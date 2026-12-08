'use strict';
const MANIFEST = 'flutter-app-manifest';
const TEMP = 'flutter-temp-cache';
const CACHE_NAME = 'flutter-app-cache';

const RESOURCES = {"ishara_engine.js": "41e00b0e15eeb85eba24f168780f259c",
"flutter_bootstrap.js": "a223fd4cdb7be1d37e727553e7e48300",
"assets/packages/cupertino_icons/assets/CupertinoIcons.ttf": "e986ebe42ef785b27164c36a9abc7818",
"assets/AssetManifest.bin": "9886ae428ae4f1142025f4641b48dfa9",
"assets/assets/fonts/Cairo-700.ttf": "220673de9aa5bc38e66a66beea6608fe",
"assets/assets/fonts/Cairo-500.ttf": "cf768d00d63e72e3c43fde1518e56238",
"assets/assets/fonts/Cairo-800.ttf": "64d67a2f665715b40b168c974d083848",
"assets/assets/icons/icon-set-sheet.jpg": "07d0dbac1f4a699c2f9c0c1cd72b576f",
"assets/assets/characters/pair-full-size.jpg": "5c6c351e52e71235176548b88951b6d1",
"assets/assets/characters/pair.png": "d605b1f613fe8ebf5448a21f441b8cd1",
"assets/assets/characters/girl.png": "5160bd1666d07a334a70aa9efe435f61",
"assets/assets/characters/poses-sheet.jpg": "4bccd34d6dc53fb17ce5eaf22f576982",
"assets/assets/characters/boy.png": "1b93833f309e82a589c3839bf924149a",
"assets/assets/data/vocabulary.json": "eed6eaecbeb1136befe57dc5d5a66fff",
"assets/assets/brand/components-sheet.jpg": "dcc90a7dd40e3c7705925b27f96e0180",
"assets/assets/brand/ui/badge-error.png": "a6b8392090008426fdfacdfd8445b309",
"assets/assets/brand/ui/badge-success.png": "982622c2ce72ae219717b3e5d24504a4",
"assets/assets/brand/ui-sheet.jpg": "71d1cd057b7f4dd2f509559f60e044b6",
"assets/assets/brand/logo-with-wordmark-large.jpg": "f990b8168faf03cd39a1b05a92b776ca",
"assets/assets/brand/icons/back-256.png": "5030b1385ea5c86ae953e5667cdcabb7",
"assets/assets/brand/icons/copy-128.png": "07842478ff1aaabd1ff66b02b47bd2d4",
"assets/assets/brand/icons/history-128.png": "f5da3b9ca381a5fb03c02b252e075e24",
"assets/assets/brand/icons/logout-128.png": "5d644d8515ace295ebbf738c3f0d02a6",
"assets/assets/brand/icons/document-256.png": "f481c2f40eb8a5a42bca22efaca96f8e",
"assets/assets/brand/icons/stop-256.png": "b8992549f9dd0f1875608e0502bf9279",
"assets/assets/brand/icons/translate-128.png": "6520da8c63bdea4fad32d5c239743d8f",
"assets/assets/brand/icons/waveform-256.png": "432a14b39c2f848fe2412d4ed66dbfe0",
"assets/assets/brand/icons/person-128.png": "4ef106eeb957deb1c65b16db22e02fe5",
"assets/assets/brand/icons/pause-256.png": "44ef9feb61b464f2c12f5e6ba9699e39",
"assets/assets/brand/icons/camera-256.png": "df47b8955b32c1218987738c234e24eb",
"assets/assets/brand/icons/fullscreen-256.png": "1d228415f72019cb963004f048c10536",
"assets/assets/brand/icons/refresh-128.png": "e163ca56fdf45fd2bda844934d1f6ece",
"assets/assets/brand/icons/share-256.png": "03d7cb2b1e82f67b2f6f7fe189a97f68",
"assets/assets/brand/icons/share-128.png": "fdec77128105ddf4160f6a9c4957f6dc",
"assets/assets/brand/icons/sign-128.png": "9593d33d6ac48438cf895d47322aad03",
"assets/assets/brand/icons/play-128.png": "0802a9cbe9f764d8d8536bffb5d36d94",
"assets/assets/brand/icons/search-128.png": "df72516ba426fd18bb42020008948362",
"assets/assets/brand/icons/bell-128.png": "12647cb7c09156d375cf3fb6b701685a",
"assets/assets/brand/icons/star-256.png": "70f8ace89368f942ec38f61b2cca89e1",
"assets/assets/brand/icons/search-256.png": "68ac2be2175eca95fc9767d61e7e7901",
"assets/assets/brand/icons/logout-256.png": "85a49cc03f7ec65c51b6471c67c56dea",
"assets/assets/brand/icons/fullscreen-128.png": "4d4fa5021335e21f39b11eec707c4b6a",
"assets/assets/brand/icons/heart-128.png": "9168cf88064dcca01b6af871bcf7de91",
"assets/assets/brand/icons/history-256.png": "eef91ea9f9db6956293db62913316b30",
"assets/assets/brand/icons/home-128.png": "5946aa3e235661b9bc3728c43a1b152e",
"assets/assets/brand/icons/document-128.png": "b882cee6dee2810121b7f13b2be49197",
"assets/assets/brand/icons/camera-128.png": "94a0316c515e0cc260cb9a5caeac107f",
"assets/assets/brand/icons/bell-256.png": "1b9d9dfd82fe6916b252bfb4615429e7",
"assets/assets/brand/icons/login-256.png": "8b2526cbd46d2beec65447dc63fcd254",
"assets/assets/brand/icons/heart-256.png": "1bc31a479d8446cbda48be6914611d8d",
"assets/assets/brand/icons/info-256.png": "e93a173b4e717b06bb68313f62cee2a3",
"assets/assets/brand/icons/sign-256.png": "e5574bfbbc4dfe87cb3e7b34fffcfa33",
"assets/assets/brand/icons/settings-128.png": "c77110f83bb6a515408e36a6a7a912b5",
"assets/assets/brand/icons/play-circle-128.png": "82c0882d5d83981b04aec1671758f3ef",
"assets/assets/brand/icons/waveform-128.png": "3922c77c883d9250fd4beae894cbab8d",
"assets/assets/brand/icons/star-128.png": "9b889befccc769fabf1bd512b42fbd28",
"assets/assets/brand/icons/filter-256.png": "70e9c8c4fca49f65a825b9797e84697f",
"assets/assets/brand/icons/trash-128.png": "e52172b7b5838402e1eeb07c54b5a623",
"assets/assets/brand/icons/play-256.png": "5e28ca2dd53b22ae6fb354b502d91c4c",
"assets/assets/brand/icons/refresh-256.png": "40fb349cb2f2279d0d2bed15ed76849f",
"assets/assets/brand/icons/login-128.png": "e93a6acb54d6c85c49105144d820347e",
"assets/assets/brand/icons/text-256.png": "f96be5f7707c72a503b57c53997d6562",
"assets/assets/brand/icons/home-256.png": "2a46cb07d88c182f7f368fb68beaa915",
"assets/assets/brand/icons/microphone-256.png": "de8401b16ae0cd5453efea39ae6b72c4",
"assets/assets/brand/icons/text-128.png": "163fd796532673c8ec2751cb436703d1",
"assets/assets/brand/icons/translate-256.png": "38def8be96584a0ba03c7d48741d5415",
"assets/assets/brand/icons/trash-256.png": "a0ccfa4ded20b1afb028bd9c378d6f43",
"assets/assets/brand/icons/back-128.png": "c374ff1a42fc571fe50a21361a21720a",
"assets/assets/brand/icons/play-circle-256.png": "e73576336d16924d53599d10c1297377",
"assets/assets/brand/icons/person-256.png": "84b4bebd5ab156c9a0586a9d0fde565e",
"assets/assets/brand/icons/pause-128.png": "87d35366b25c9a89e1abc4e18749c4e2",
"assets/assets/brand/icons/globe-256.png": "ce916ebb7a0034adab157be1305b2764",
"assets/assets/brand/icons/microphone-128.png": "1a2a50310a1f730be91efed1eddc3196",
"assets/assets/brand/icons/copy-256.png": "baf796f0fda9066beeebc1abd9a49a11",
"assets/assets/brand/icons/info-128.png": "27226ce0648ab73e24dd37689672e96d",
"assets/assets/brand/icons/stop-128.png": "9cc5314526716e5a0095cba0dc03dff6",
"assets/assets/brand/icons/globe-128.png": "2b019c9b8f593066b9818ed79772c9e8",
"assets/assets/brand/icons/filter-128.png": "b2260a9e8aea2dd159ae2371106e47d4",
"assets/assets/brand/icons/settings-256.png": "942182226b5d2a56619b63627f88c67d",
"assets/assets/brand/avatars/girl-heart.png": "6693bf2847260cbf23beee5bbefb1afe",
"assets/assets/brand/avatars/girl-pointing-up.png": "d374a77d8aed121e38fc702392f50f4a",
"assets/assets/brand/avatars/girl-open-palms.png": "c0bba3043d2d9b91c7cade2744b1693b",
"assets/assets/brand/avatars/girl-arms-crossed.png": "8309ef1a6508cf4f5966df09af4c703e",
"assets/assets/brand/avatars/girl-laptop-sitting.png": "d1fd2796ac374ed7432880878f0c57cf",
"assets/assets/brand/avatars/boy-laptop-sitting.png": "171d58cfb63a6d6c09547890c384c018",
"assets/assets/brand/avatars/girl-phone-translate.png": "a6d65e89276f71f06ada0ec61fdc35be",
"assets/assets/brand/avatars/boy-pointing-up.png": "40cec0b5268eca945e6d75346d7962eb",
"assets/assets/brand/avatars/girl-check-badge.png": "1aa5dd7b2958cabe4e8343f95e0c238c",
"assets/assets/brand/avatars/girl-laptop.png": "21f2f15f7821566635f2166f2f7af42f",
"assets/assets/brand/avatars/boy-badge-check.png": "f9ac922e7250f621525c127765096b1b",
"assets/assets/brand/avatars/boy-laptop.png": "a541a4d8fab0d2183e7109bc1d3bdaba",
"assets/assets/brand/avatars/boy-presenting.png": "1c2c24f2000e68a2d7ac42ed356078c9",
"assets/assets/brand/avatars/girl-thumbsup.png": "9bbab1a2dd34cb6e4ce428cce4ea5acf",
"assets/assets/brand/avatars/boy-thumbsup.png": "796ebdac0646c1fdb86ba80a45829716",
"assets/assets/brand/avatars/girl-phone-text.png": "798d79a86690190e273f684c79a3e155",
"assets/assets/brand/avatars/boy-thinking.png": "53571ac2b7e127dd23c289c59a3599a0",
"assets/assets/brand/avatars/boy-hero-thumbsup.png": "96f9d396dba25b0d0c5263d176500172",
"assets/assets/brand/avatars/boy-phone-voice.png": "e51662e5b479e4e6b63bec5a01194757",
"assets/assets/brand/avatars/girl-hero-wave.png": "8687ad101df906a694a79e44e0c9fcea",
"assets/assets/brand/avatars/boy-shrug.png": "748ac2f3c91eb4c3ff59e90829940889",
"assets/assets/brand/avatars/boy-phone-audio.png": "5c51d5d03f1d5343b8b8e909b9bb4fae",
"assets/assets/brand/avatars/boy-check-badge.png": "e8445be106f019dfe022b55065143b54",
"assets/assets/brand/avatars/girl-headphones.png": "cecf0f8ba7251742311cfbf671346f9a",
"assets/assets/brand/avatars/boy-arms-crossed.png": "bf1263908c80270b57ad431d3b10efa1",
"assets/assets/brand/avatars/girl-badge-check.png": "17661339bc1e33a48db7267377634918",
"assets/assets/brand/avatars/boy-celebrate.png": "22e42cb5f80fce7a5920d0cc6d25e955",
"assets/assets/brand/avatars/girl-tablet.png": "19589c5924b377c83430bed10c6c05ba",
"assets/assets/brand/logo-with-wordmark.png": "e238c7ab00ccda7fb982a412f00fdc4f",
"assets/assets/brand/logo-mark.jpg": "45ca6696bd2c3050aeb831d25a35c8e1",
"assets/assets/brand/logo/mark.png": "c9a7c2f2ff7ba53d418f553966bd2fc7",
"assets/assets/brand/logo/lockup-wordmark.png": "5378e9747ad0e80b6a091373d4eb6d1e",
"assets/assets/brand/logo/lockup-full.png": "54c805a0337e270e7b835b13425340f1",
"assets/assets/brand/logo/app-icon-dark.png": "852858f225ffd6ff34213aca67d172d5",
"assets/assets/brand/logo/app-icon-light.png": "c7cc3778b0f53457b6c498cc28860209",
"assets/assets/brand/logo-with-tagline.jpg": "654b7b1f28f134dd3178a302b4e61e8f",
"assets/assets/brand/logo-mark.png": "9421ec0ae978167c24827b2f329d1eec",
"assets/assets/brand/logo-with-tagline.png": "df1c85bec0483318142ce6332451a83c",
"assets/fonts/MaterialIcons-Regular.otf": "d90ddc2463782a1b6b02e1458bf23e25",
"assets/NOTICES": "8369bcc3fe9b51cb1b8db2248b2d19bc",
"assets/AssetManifest.json": "24b4fe1a3fdc723fdde50d7a45d11d29",
"assets/shaders/ink_sparkle.frag": "ecc85a2e95f5e9f53123dcaf8cb9b6ce",
"assets/AssetManifest.bin.json": "f01181c5eabf95346adb71b9bf8de9cc",
"assets/FontManifest.json": "e9677a68ec0a11be887b3bd42882afa1",
"flutter.js": "f393d3c16b631f36852323de8e583132",
"models/karsl502_labels.json": "eed6eaecbeb1136befe57dc5d5a66fff",
"models/RobotExpressive.glb": "70610664823701a3341a6e3db0af2fa7",
"models/sign_gru.onnx": "38dda81411dff6465e055e18d3a2bbbd",
"icons/Icon-192.png": "ac9a721a12bbc803b44f645561ecb1e1",
"icons/Icon-maskable-512.png": "301a7604d45b3e739efc881eb04896ea",
"icons/Icon-512.png": "96e752610906ba2a93c65f8abe1645f1",
"icons/Icon-maskable-192.png": "c457ef57daa1d16f64b27b786ec2ea3c",
"main.dart.js": "c23f6e72f3d00efacd9487d224efc8f7",
"index.html": "e805832f9373669044f582e02c284cfb",
"/": "e805832f9373669044f582e02c284cfb",
"vendor/model-viewer.min.js": "a9dc98f8bf360be897a0898a7395f905",
"favicon.png": "5dcef449791fa27946b3d35ad8803796",
"version.json": "d4112186afd5ca64f9ba0f997792f973",
"manifest.json": "a7082c947aab0561334b37b31507aad9",
"canvaskit/chromium/canvaskit.js": "671c6b4f8fcc199dcc551c7bb125f239",
"canvaskit/chromium/canvaskit.wasm": "b1ac05b29c127d86df4bcfbf50dd902a",
"canvaskit/chromium/canvaskit.js.symbols": "a012ed99ccba193cf96bb2643003f6fc",
"canvaskit/canvaskit.js": "66177750aff65a66cb07bb44b8c6422b",
"canvaskit/skwasm.js": "694fda5704053957c2594de355805228",
"canvaskit/skwasm.worker.js": "89990e8c92bcb123999aa81f7e203b1c",
"canvaskit/skwasm.js.symbols": "262f4827a1317abb59d71d6c587a93e2",
"canvaskit/canvaskit.wasm": "1f237a213d7370cf95f443d896176460",
"canvaskit/canvaskit.js.symbols": "48c83a2ce573d9692e8d970e288d75f7",
"canvaskit/skwasm.wasm": "9f0c0c02b82a910d12ce0543ec130e60"};
// The application shell files that are downloaded before a service worker can
// start.
const CORE = ["main.dart.js",
"index.html",
"flutter_bootstrap.js",
"assets/AssetManifest.bin.json",
"assets/FontManifest.json"];

// During install, the TEMP cache is populated with the application shell files.
self.addEventListener("install", (event) => {
  self.skipWaiting();
  return event.waitUntil(
    caches.open(TEMP).then((cache) => {
      return cache.addAll(
        CORE.map((value) => new Request(value, {'cache': 'reload'})));
    })
  );
});
// During activate, the cache is populated with the temp files downloaded in
// install. If this service worker is upgrading from one with a saved
// MANIFEST, then use this to retain unchanged resource files.
self.addEventListener("activate", function(event) {
  return event.waitUntil(async function() {
    try {
      var contentCache = await caches.open(CACHE_NAME);
      var tempCache = await caches.open(TEMP);
      var manifestCache = await caches.open(MANIFEST);
      var manifest = await manifestCache.match('manifest');
      // When there is no prior manifest, clear the entire cache.
      if (!manifest) {
        await caches.delete(CACHE_NAME);
        contentCache = await caches.open(CACHE_NAME);
        for (var request of await tempCache.keys()) {
          var response = await tempCache.match(request);
          await contentCache.put(request, response);
        }
        await caches.delete(TEMP);
        // Save the manifest to make future upgrades efficient.
        await manifestCache.put('manifest', new Response(JSON.stringify(RESOURCES)));
        // Claim client to enable caching on first launch
        self.clients.claim();
        return;
      }
      var oldManifest = await manifest.json();
      var origin = self.location.origin;
      for (var request of await contentCache.keys()) {
        var key = request.url.substring(origin.length + 1);
        if (key == "") {
          key = "/";
        }
        // If a resource from the old manifest is not in the new cache, or if
        // the MD5 sum has changed, delete it. Otherwise the resource is left
        // in the cache and can be reused by the new service worker.
        if (!RESOURCES[key] || RESOURCES[key] != oldManifest[key]) {
          await contentCache.delete(request);
        }
      }
      // Populate the cache with the app shell TEMP files, potentially overwriting
      // cache files preserved above.
      for (var request of await tempCache.keys()) {
        var response = await tempCache.match(request);
        await contentCache.put(request, response);
      }
      await caches.delete(TEMP);
      // Save the manifest to make future upgrades efficient.
      await manifestCache.put('manifest', new Response(JSON.stringify(RESOURCES)));
      // Claim client to enable caching on first launch
      self.clients.claim();
      return;
    } catch (err) {
      // On an unhandled exception the state of the cache cannot be guaranteed.
      console.error('Failed to upgrade service worker: ' + err);
      await caches.delete(CACHE_NAME);
      await caches.delete(TEMP);
      await caches.delete(MANIFEST);
    }
  }());
});
// The fetch handler redirects requests for RESOURCE files to the service
// worker cache.
self.addEventListener("fetch", (event) => {
  if (event.request.method !== 'GET') {
    return;
  }
  var origin = self.location.origin;
  var key = event.request.url.substring(origin.length + 1);
  // Redirect URLs to the index.html
  if (key.indexOf('?v=') != -1) {
    key = key.split('?v=')[0];
  }
  if (event.request.url == origin || event.request.url.startsWith(origin + '/#') || key == '') {
    key = '/';
  }
  // If the URL is not the RESOURCE list then return to signal that the
  // browser should take over.
  if (!RESOURCES[key]) {
    return;
  }
  // If the URL is the index.html, perform an online-first request.
  if (key == '/') {
    return onlineFirst(event);
  }
  event.respondWith(caches.open(CACHE_NAME)
    .then((cache) =>  {
      return cache.match(event.request).then((response) => {
        // Either respond with the cached resource, or perform a fetch and
        // lazily populate the cache only if the resource was successfully fetched.
        return response || fetch(event.request).then((response) => {
          if (response && Boolean(response.ok)) {
            cache.put(event.request, response.clone());
          }
          return response;
        });
      })
    })
  );
});
self.addEventListener('message', (event) => {
  // SkipWaiting can be used to immediately activate a waiting service worker.
  // This will also require a page refresh triggered by the main worker.
  if (event.data === 'skipWaiting') {
    self.skipWaiting();
    return;
  }
  if (event.data === 'downloadOffline') {
    downloadOffline();
    return;
  }
});
// Download offline will check the RESOURCES for all files not in the cache
// and populate them.
async function downloadOffline() {
  var resources = [];
  var contentCache = await caches.open(CACHE_NAME);
  var currentContent = {};
  for (var request of await contentCache.keys()) {
    var key = request.url.substring(origin.length + 1);
    if (key == "") {
      key = "/";
    }
    currentContent[key] = true;
  }
  for (var resourceKey of Object.keys(RESOURCES)) {
    if (!currentContent[resourceKey]) {
      resources.push(resourceKey);
    }
  }
  return contentCache.addAll(resources);
}
// Attempt to download the resource online before falling back to
// the offline cache.
function onlineFirst(event) {
  return event.respondWith(
    fetch(event.request).then((response) => {
      return caches.open(CACHE_NAME).then((cache) => {
        cache.put(event.request, response.clone());
        return response;
      });
    }).catch((error) => {
      return caches.open(CACHE_NAME).then((cache) => {
        return cache.match(event.request).then((response) => {
          if (response != null) {
            return response;
          }
          throw error;
        });
      });
    })
  );
}
