'use strict';
const MANIFEST = 'flutter-app-manifest';
const TEMP = 'flutter-temp-cache';
const CACHE_NAME = 'flutter-app-cache';

const RESOURCES = {"ishara_engine.js": "41e00b0e15eeb85eba24f168780f259c",
"flutter_bootstrap.js": "3aa3d8ddf84540f82ae88d624888db42",
"assets/packages/cupertino_icons/assets/CupertinoIcons.ttf": "e986ebe42ef785b27164c36a9abc7818",
"assets/AssetManifest.bin": "c56b58bda1fa71e4018bf606c4e60adb",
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
"assets/assets/brand/ui-sheet.jpg": "71d1cd057b7f4dd2f509559f60e044b6",
"assets/assets/brand/logo-with-wordmark-large.jpg": "f990b8168faf03cd39a1b05a92b776ca",
"assets/assets/brand/logo-with-wordmark.png": "e238c7ab00ccda7fb982a412f00fdc4f",
"assets/assets/brand/logo-mark.jpg": "45ca6696bd2c3050aeb831d25a35c8e1",
"assets/assets/brand/logo-with-tagline.jpg": "654b7b1f28f134dd3178a302b4e61e8f",
"assets/assets/brand/logo-mark.png": "9421ec0ae978167c24827b2f329d1eec",
"assets/assets/brand/logo-with-tagline.png": "df1c85bec0483318142ce6332451a83c",
"assets/fonts/MaterialIcons-Regular.otf": "08314ed1d4dd44f96e3418b538dcb10b",
"assets/NOTICES": "8369bcc3fe9b51cb1b8db2248b2d19bc",
"assets/AssetManifest.json": "80773f201b6832e3969161969928a546",
"assets/shaders/ink_sparkle.frag": "ecc85a2e95f5e9f53123dcaf8cb9b6ce",
"assets/AssetManifest.bin.json": "bf7d08c240f254d1fc6333987f89d957",
"assets/FontManifest.json": "e9677a68ec0a11be887b3bd42882afa1",
"flutter.js": "f393d3c16b631f36852323de8e583132",
"models/karsl502_labels.json": "eed6eaecbeb1136befe57dc5d5a66fff",
"models/sign_gru.onnx": "38dda81411dff6465e055e18d3a2bbbd",
"icons/Icon-192.png": "ac9a721a12bbc803b44f645561ecb1e1",
"icons/Icon-maskable-512.png": "301a7604d45b3e739efc881eb04896ea",
"icons/Icon-512.png": "96e752610906ba2a93c65f8abe1645f1",
"icons/Icon-maskable-192.png": "c457ef57daa1d16f64b27b786ec2ea3c",
"main.dart.js": "e2e7d2f459ed7c7adeddc4faa33014a4",
"index.html": "b0d802755254484c07105adabb838c37",
"/": "b0d802755254484c07105adabb838c37",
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
