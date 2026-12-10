// Ishara in-browser engine: camera -> MediaPipe landmarks -> 306 features -> ONNX -> top-k.
//
// The feature contract is copied from the engine repository, not re-invented:
//   ml/extract_landmarks.py::frame_features  (258 base numbers, shoulder-normalised)
//   ml/handshape.py::hand_features           (46 handshape numbers)
//   ml/build_features_v2.py                  (306 = 258 + 46 + 2 normalisation markers)
// If the training side changes any of those, this file changes with it.
//
// Only strings cross into Dart, so the app never depends on a JS type shape.

const VISION = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14";
const POSE_TASK = "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task";
const HAND_TASK = "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";
const POSE_DIM = 132, HAND_DIM = 63, FEAT_DIM = 258, HANDSHAPE_DIM = 46, MODEL_DIM = 306;
const CLIP_FRAMES = 8, RECORD_MS = 2400, CAPTURE_FPS = 15;

let poseLM = null, handLM = null, session = null, labels = [], inputName = "";
let video = null, stream = null, loop = 0, latest = null, lastError = "", ready = false;
let capTimer = 0, capturing = false, captured = [];
let recent = [];
const SMOKE = /(^|[?&])auto=[12]/.test(location.search);
function mark(t) { if (SMOKE) { try { document.title = t; } catch (_) {} } }

const FINGERS = [[0, 1, 2, 3, 4], [0, 5, 6, 7, 8], [0, 9, 10, 11, 12], [0, 13, 14, 15, 16], [0, 17, 18, 19, 20]];
const TIPS = [4, 8, 12, 16, 20];

function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
function norm(a) { return Math.sqrt(dot(a, a)); }
function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
function angle(a, b, c) {
  const v1 = sub(a, b), v2 = sub(c, b);
  const n1 = norm(v1), n2 = norm(v2);
  if (n1 < 1e-8 || n2 < 1e-8) return 0;
  return Math.acos(Math.max(-1, Math.min(1, dot(v1, v2) / (n1 * n2))));
}

// 258 base features. Mirrors frame_features() in ml/extract_landmarks.py.
function baseFeatures(posePts, handList) {
  const feat = new Float32Array(FEAT_DIM);
  if (!posePts || posePts.length < 33) return feat;
  const mid = [(posePts[11][0] + posePts[12][0]) / 2, (posePts[11][1] + posePts[12][1]) / 2];
  let width = Math.hypot(posePts[11][0] - posePts[12][0], posePts[11][1] - posePts[12][1]);
  if (!isFinite(width) || width < 1e-3) width = 1;
  for (let i = 0; i < 33; i++) {
    feat[i * 4 + 0] = (posePts[i][0] - mid[0]) / width;
    feat[i * 4 + 1] = (posePts[i][1] - mid[1]) / width;
    feat[i * 4 + 2] = posePts[i][2] / width;
    feat[i * 4 + 3] = posePts[i][3];
  }
  if (handList && handList.length) {
    const ordered = handList.slice().sort((a, b) => a.pts[0][0] - b.pts[0][0]);
    let slots;
    if (ordered.length === 1) {
      const label = ordered[0].label || "Right";
      slots = [label === "Left" ? 0 : 1];
    } else {
      slots = [0, 1];
    }
    for (let k = 0; k < slots.length && k < ordered.length; k++) {
      const slot = slots[k], pts = ordered[k].pts;
      const off = POSE_DIM + slot * HAND_DIM;
      for (let i = 0; i < 21; i++) {
        feat[off + i * 3 + 0] = (pts[i][0] - mid[0]) / width;
        feat[off + i * 3 + 1] = (pts[i][1] - mid[1]) / width;
        feat[off + i * 3 + 2] = pts[i][2] / width;
      }
    }
  }
  return feat;
}

// 46 handshape numbers. Mirrors hand_features() in ml/handshape.py.
function handFeatures(pts, present, out, off) {
  for (let i = 0; i < 22; i++) out[off + i] = 0;
  if (!present) return;
  const wrist = pts[0];
  let palm = norm(sub(pts[9], wrist));
  if (!isFinite(palm) || palm < 1e-6) palm = 1;
  let i = 0;
  for (const chain of FINGERS) {
    for (const j of [1, 2, 3]) {
      out[off + i] = angle(pts[chain[j - 1]], pts[chain[j]], pts[chain[j + 1]]);
      i++;
    }
  }
  for (const tip of TIPS) {
    out[off + i] = norm(sub(pts[tip], wrist)) / palm;
    i++;
  }
  const n = cross(sub(pts[5], wrist), sub(pts[17], wrist));
  const len = norm(n);
  if (len > 1e-8) { out[off + i] = n[0] / len; out[off + i + 1] = n[1] / len; out[off + i + 2] = n[2] / len; }
  out[off + 21] = 1;
}

function toModel(frames258) {
  const n = frames258.length;
  const out = new Float32Array(n * MODEL_DIM);
  const hs = new Float32Array(HANDSHAPE_DIM);
  for (let t = 0; t < n; t++) {
    const row = frames258[t];
    out.set(row, t * MODEL_DIM);
    const left = [], right = [];
    for (let i = 0; i < 21; i++) {
      left.push([row[132 + i * 3], row[132 + i * 3 + 1], row[132 + i * 3 + 2]]);
      right.push([row[195 + i * 3], row[195 + i * 3 + 1], row[195 + i * 3 + 2]]);
    }
    const leftPresent = left.some((p) => Math.abs(p[0]) + Math.abs(p[1]) + Math.abs(p[2]) > 0);
    const rightPresent = right.some((p) => Math.abs(p[0]) + Math.abs(p[1]) + Math.abs(p[2]) > 0);
    handFeatures(left, leftPresent, hs, 0);
    handFeatures(right, rightPresent, hs, 22);
    out.set(hs, t * MODEL_DIM + FEAT_DIM);
    out[t * MODEL_DIM + 300] = 0; // raw, not signer-normalised
    out[t * MODEL_DIM + 301] = 0;
  }
  return out;
}

function softmaxTop(logits, k) {
  let max = -Infinity;
  for (let i = 0; i < logits.length; i++) if (logits[i] > max) max = logits[i];
  let sum = 0;
  const exps = new Float64Array(logits.length);
  for (let i = 0; i < logits.length; i++) { exps[i] = Math.exp(logits[i] - max); sum += exps[i]; }
  const idx = Array.from({ length: logits.length }, (_, i) => i);
  idx.sort((a, b) => exps[b] - exps[a]);
  const top = [];
  for (let i = 0; i < Math.min(k, idx.length); i++) {
    const j = idx[i];
    top.push({ label: String(labels[j] ?? j), confidence: +(exps[j] / sum).toFixed(4) });
  }
  return top;
}

async function ensureLandmarkers() {
  if (poseLM) return;
  const vision = await import(VISION);
  const files = await vision.FilesetResolver.forVisionTasks(VISION + "/wasm");
  poseLM = await vision.PoseLandmarker.createFromOptions(files, {
    baseOptions: {
      modelAssetPath: "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task",
      delegate: "CPU",
    },
    runningMode: "VIDEO", numPoses: 1,
  });
  handLM = await vision.HandLandmarker.createFromOptions(files, {
    baseOptions: {
      modelAssetPath: "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
      delegate: "CPU",
    },
    runningMode: "VIDEO", numHands: 2,
  });
}

// Load everything the camera path needs before the camera opens, so a first run can show real
// work instead of a stalled screen. Idempotent: start() reuses whatever is already loaded.
async function prepareAll() {
  if (prepareAll._done) return { ok: true, labels: labels.length, input: inputName };
  await ensureLandmarkers();
  if (!session) {
    const ort = window.ort;
    if (!ort) throw new Error("onnxruntime-web did not load");
    ort.env.wasm.wasmPaths = "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.19.2/dist/";
    session = await ort.InferenceSession.create("/ishara-web/models/sign_gru.onnx", { executionProviders: ["wasm"] });
    inputName = session.inputNames[0];
    const res = await fetch("/ishara-web/models/karsl502_labels.json");
    const j = await res.json();
    labels = j.AR_WORDS || [];
  }
  prepareAll._done = true;
  return { ok: true, labels: labels.length, input: inputName };
}

function grab() {
  if (!video || video.readyState < 2) return null;
  const ts = performance.now();
  const pose = poseLM.detectForVideo(video, ts);
  const hands = handLM.detectForVideo(video, ts);
  const posePts = pose && pose.landmarks && pose.landmarks.length
    ? pose.landmarks[0].map((p) => [p.x, p.y, p.z, p.visibility ?? 1])
    : null;
  const handList = [];
  if (hands && hands.landmarks && hands.landmarks.length) {
    const handed = hands.handednesses || hands.handedness || [];
    hands.landmarks.forEach((lm, i) => {
      const label = handed[i] && handed[i][0] ? handed[i][0].categoryName : "";
      handList.push({ pts: lm.map((p) => [p.x, p.y, p.z]), label });
    });
  }
  return baseFeatures(posePts, handList);
}

function tick() {
  try {
    const f = grab();
    if (f) latest = f;
    // Rolling window for live recognition: the last ~2.5 s of frames at camera rate.
    if (f) { recent.push(f); if (recent.length > 40) recent.shift(); }
    if (capturing && f) captured.push(f);
  } catch (e) {
    lastError = (e && (e.stack ? String(e.stack) : String(e.message || e))) || "unknown"; mark("ERR " + lastError);
  }
  loop = requestAnimationFrame(tick);
}

export const isharaEngine = {
  status() {
    return JSON.stringify({ ready, error: lastError, hasVideo: !!video, labels: labels.length });
  },

  // Used by the download screen: does the real loading, reports nothing it did not do.
  async prepare() {
    try {
      lastError = "";
      const r = await prepareAll();
      mark("PREPARED labels=" + r.labels);
      return JSON.stringify({ ok: true, labels: r.labels, input: r.input });
    } catch (e) {
      lastError = (e && (e.stack ? String(e.stack) : String(e.message || e))) || "unknown";
      mark("ERR " + lastError);
      return JSON.stringify({ ok: false, error: lastError });
    }
  },

  async start(hostId) {
    try {
      lastError = "";
      const prep = await prepareAll();
      if (!prep.ok) throw new Error(prep.error || 'model did not load');
      let host = document.getElementById(hostId);
      for (let i = 0; i < 40 && !host; i++) {
        await new Promise((r) => setTimeout(r, 50));
        host = document.getElementById(hostId);
      }
      if (!host) throw new Error("camera host not found");
      if (!video) {
        video = document.createElement("video");
        video.autoplay = true; video.muted = true; video.playsInline = true;
        video.style.cssText = "width:100%;height:100%;object-fit:cover;transform:scaleX(-1);border-radius:inherit";
        host.appendChild(video);
      }
      if (!stream) {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 640 } }, audio: false });
        video.srcObject = stream;
        await video.play();
      }
      if (!loop) tick();
      ready = true;
      mark("START_OK labels=" + labels.length + " input=" + inputName);
      return JSON.stringify({ ok: true, labels: labels.length, input: inputName });
    } catch (e) {
      lastError = (e && (e.stack ? String(e.stack) : String(e.message || e))) || "unknown"; mark("ERR " + lastError);
      return JSON.stringify({ ok: false, error: lastError });
    }
  },

  begin() {
    captured = []; capturing = true;
    clearTimeout(capTimer);
    capTimer = setTimeout(() => { capturing = false; }, RECORD_MS);
    return JSON.stringify({ ok: true, ms: RECORD_MS });
  },

  async recognise(topK) {
    const t0 = performance.now();
    try {
      let frames = captured;
      if (frames.length < CLIP_FRAMES) {
        return JSON.stringify({ ok: false, error: "not enough frames: " + frames.length + ". Hold the sign for about two seconds." });
      }
      // evenly spaced 8 frames, the same clip length the training pipeline uses
      const picked = [];
      for (let i = 0; i < CLIP_FRAMES; i++) {
        picked.push(frames[Math.round(i * (frames.length - 1) / (CLIP_FRAMES - 1))]);
      }
      const handFrames = picked.filter((row) => { for (let i = 132; i < 258; i++) if (row[i] !== 0) return true; return false; }).length;
      if (handFrames < 3) {
        return JSON.stringify({ ok: false, noHands: true, handFrames, error: "no hands seen" });
      }
      const ort = window.ort;
      const data = toModel(picked);
      const tensor = new ort.Tensor("float32", data, [1, CLIP_FRAMES, MODEL_DIM]);
      const feeds = {}; feeds[inputName] = tensor;
      const out = await session.run(feeds);
      const logits = Array.from(out[session.outputNames[0]].data);
      const top = softmaxTop(logits, topK || 5);
      const confidence = top.length ? top[0].confidence : 0;
      const margin = top.length > 1 ? +(top[0].confidence - top[1].confidence).toFixed(4) : 0;
      mark("RESULT " + top[0].label + " " + confidence + " frames=" + frames.length);
      return JSON.stringify({
        ok: true, top, confidence, margin, abstain: confidence < 0.35,
        frames: frames.length, ms: Math.round(performance.now() - t0),
      });
    } catch (e) {
      lastError = (e && (e.stack ? String(e.stack) : String(e.message || e))) || "unknown"; mark("ERR " + lastError);
      return JSON.stringify({ ok: false, error: lastError });
    }
  },

  // Smoke-only: run the same two landmarkers over still images and return the raw 258
  // numbers per frame, so the browser path can be compared with ml/extract_landmarks.py on
  // identical pixels. Unreachable without ?auto= in the URL.
  async compareFrames(urls) {
    if (!SMOKE) return JSON.stringify({ ok: false, error: "smoke only" });
    try {
      await ensureLandmarkers();
      const vision = await import(VISION);
      const files = await vision.FilesetResolver.forVisionTasks(VISION + "/wasm");
      const poseImg = await vision.PoseLandmarker.createFromOptions(files, {
        baseOptions: { modelAssetPath: POSE_TASK, delegate: "CPU" }, runningMode: "IMAGE", numPoses: 1,
      });
      const handImg = await vision.HandLandmarker.createFromOptions(files, {
        baseOptions: { modelAssetPath: HAND_TASK, delegate: "CPU" }, runningMode: "IMAGE", numHands: 2,
      });
      const vid = [], img = [], tVid = [], tImg = [];
      const collect = (pose, hands) => {
        const posePts = pose && pose.landmarks && pose.landmarks.length
          ? pose.landmarks[0].map((p) => [p.x, p.y, p.z, p.visibility ?? 1]) : null;
        const handList = [];
        const handed = (hands && (hands.handednesses || hands.handedness)) || [];
        if (hands && hands.landmarks) {
          hands.landmarks.forEach((lm, k) => {
            const label = handed[k] && handed[k][0] ? handed[k][0].categoryName : "";
            handList.push({ pts: lm.map((p) => [p.x, p.y, p.z]), label });
          });
        }
        return Array.from(baseFeatures(posePts, handList));
      };
      for (let i = 0; i < urls.length; i++) {
        const im = new Image();
        im.src = urls[i];
        await im.decode();
        const c = document.createElement("canvas");
        c.width = im.naturalWidth; c.height = im.naturalHeight;
        c.getContext("2d").drawImage(im, 0, 0);
        let t0 = performance.now();
        const pv = poseLM.detectForVideo(c, i * 33), hv = handLM.detectForVideo(c, i * 33);
        tVid.push(performance.now() - t0);
        vid.push(collect(pv, hv));
        t0 = performance.now();
        const pi = poseImg.detect(c), hi = handImg.detect(c);
        tImg.push(performance.now() - t0);
        img.push(collect(pi, hi));
      }
      const avg = (a) => +(a.reduce((x, y) => x + y, 0) / Math.max(1, a.length)).toFixed(2);
      return JSON.stringify({
        ok: true, n: vid.length, ms_video: avg(tVid), ms_image: avg(tImg),
        frames_video: vid, frames_image: img,
      });
    } catch (e) {
      return JSON.stringify({ ok: false, error: String((e && (e.stack || e.message)) || e) });
    }
  },

  // S8 live recognition: the last CLIP_FRAMES frames of the rolling window, classified the same
  // way a recording is. Nothing is stored; the caller decides whether to keep the result.
  async live(topK) {
    try {
      if (recent.length < CLIP_FRAMES) {
        return JSON.stringify({ ok: false, error: "waiting for frames", have: recent.length });
      }
      const t0 = performance.now();
      const picked = [];
      for (let i = 0; i < CLIP_FRAMES; i++) {
        picked.push(recent[Math.round(i * (recent.length - 1) / (CLIP_FRAMES - 1))]);
      }
      const ort = window.ort;
      const data = toModel(picked);
      const tensor = new ort.Tensor("float32", data, [1, CLIP_FRAMES, MODEL_DIM]);
      const feeds = {}; feeds[inputName] = tensor;
      const out = await session.run(feeds);
      const logits = Array.from(out[session.outputNames[0]].data);
      const top = softmaxTop(logits, topK || 3);
      const confidence = top.length ? top[0].confidence : 0;
      return JSON.stringify({
        ok: true, top, confidence, abstain: confidence < 0.35,
        frames: recent.length, ms: Math.round(performance.now() - t0),
      });
    } catch (e) {
      lastError = (e && (e.stack ? String(e.stack) : String(e.message || e))) || "unknown";
      return JSON.stringify({ ok: false, error: lastError });
    }
  },

  stop() {
    capturing = false;
    if (loop) { cancelAnimationFrame(loop); loop = 0; }
    if (stream) { stream.getTracks().forEach((t) => t.stop()); stream = null; }
    return JSON.stringify({ ok: true });
  },
};

window.isharaEngine = isharaEngine;
