// Firebase Messaging is optional for the offline app shell. If its CDN
// scripts cannot load or Messaging is unsupported, the Service Worker must
// still evaluate so the app and offline cache continue to work.
let messaging = null;
try {
  importScripts(
    'https://www.gstatic.com/firebasejs/10.12.5/firebase-app-compat.js',
    'https://www.gstatic.com/firebasejs/10.12.5/firebase-messaging-compat.js'
  );

  firebase.initializeApp({
    apiKey: "AIzaSyCsC5eU1ZjxObi6ARA49BoFLmV8U8vDm9I",
    authDomain: "daily-word-7a44a.firebaseapp.com",
    projectId: "daily-word-7a44a",
    storageBucket: "daily-word-7a44a.firebasestorage.app",
    messagingSenderId: "747206481642",
    appId: "1:747206481642:web:3d4cce30c1b58e0c8e6993"
  });

  messaging = firebase.messaging();
} catch (error) {
  console.error('[Daily Word] Firebase Messaging could not initialize in Service Worker:', error);
}

// Offline app shell. The app's Bible verses are bundled in app.js.
const STATIC_CACHE = 'dailyword-offline-v55';
const APP_SHELL = [
  './',
  './index.html',
  './open-bible-landscape-v2.jpg',
  './prophets/',
  './prophets/index.html',
  './prophets/prophets-hero.svg',
  './prophets-hero.webp',
  './app.js',
  './reading-plan-2027.js',
  './manifest.json',
  './icon.svg',
  './icon-192.png',
  './icon-512.png',
  './timeline-scenes-14.svg',
  './timeline-scenes-16.webp.webp',
  './timeline-scenes.webp.png',
  './creation-scenes.webp',
  './bible-history/src/assets/images/event_prophets_scrolls_3d_1796381732149.jpg',
  './bible-history/src/assets/images/event_lamentations_jerusalem.jpg',
  './bible-history/src/assets/images/event_babylon_return_3d_1796380556394.jpg',
  './bible-history/src/assets/images/event_david_jerusalem_3d_1796380558128.jpg',
  './bible-history/src/assets/images/event_solomon_temple_3d_1796379501644.jpg',
  './bible-history/src/assets/images/event_elijah_carmel_3d_1796379962982.jpg',
  './bible-history/src/assets/images/event_bethlehem_nativity_3d_1796379963373.jpg'
];

const TRUSTED_STATIC_HOSTS = [
  'www.gstatic.com',
  'cdn.jsdelivr.net',
  'fonts.googleapis.com',
  'fonts.gstatic.com'
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(STATIC_CACHE);
    // Cache each shell resource independently. A missing optional image must
    // never prevent the updated app shell and JavaScript from installing.
    await Promise.all(APP_SHELL.map(async resource => {
      try {
        await cache.add(resource);
      } catch (error) {
        console.warn('[Daily Word] Optional offline resource skipped:', resource, error);
      }
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(
      names
        .filter(name => name.startsWith('dailyword-') && name !== STATIC_CACHE)
        .map(name => caches.delete(name))
    );
    await self.clients.claim();
  })());
});

function isCacheableStaticRequest(request, url) {
  if (request.method !== 'GET') return false;

  const sameOrigin = url.origin === self.location.origin;
  const trustedExternal = TRUSTED_STATIC_HOSTS.includes(url.hostname);
  const staticDestination = ['script', 'style', 'image', 'font'].includes(request.destination);
  const staticExtension = /\.(?:js|mjs|css|png|jpe?g|webp|svg|woff2?)$/i.test(url.pathname);

  return (sameOrigin || trustedExternal) && (staticDestination || staticExtension);
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // Keep page navigation working offline, including the GitHub Pages sub-path.
  if (request.mode === 'navigate' && url.origin === self.location.origin) {
    event.respondWith((async () => {
      const appRootPath = new URL('./', self.location.href).pathname;
      const isAppRoot = url.pathname === appRootPath;
      try {
        const response = await fetch(request);
        // Only cache the Daily Word home page as the offline app shell.
        // Never replace it with a separate page such as /bible-history/.
        if (isAppRoot && response && response.ok) {
          const cache = await caches.open(STATIC_CACHE);
          await cache.put('./index.html', response.clone());
        }
        return response;
      } catch (error) {
        if (!isAppRoot) throw error;
        const cachedPage = await caches.match('./index.html');
        if (cachedPage) return cachedPage;
        throw error;
      }
    })());
    return;
  }

  if (!isCacheableStaticRequest(request, url)) return;

  event.respondWith((async () => {
    const cached = await caches.match(request, { ignoreSearch: true });

    const networkUpdate = fetch(request).then(async response => {
      if (response && response.ok) {
        const cache = await caches.open(STATIC_CACHE);
        await cache.put(request, response.clone());
      }
      return response;
    });

    if (cached) {
      event.waitUntil(networkUpdate.catch(() => undefined));
      return cached;
    }

    try {
      return await networkUpdate;
    } catch (error) {
      const fallback = await caches.match(request, { ignoreSearch: true });
      if (fallback) return fallback;
      throw error;
    }
  })());
});

if (messaging) {
  messaging.onBackgroundMessage(payload => {
    const title = (payload.notification && payload.notification.title) || 'Daily Word';
    const options = {
      body: (payload.notification && payload.notification.body) || 'අද දවසේ දේව වචනය කියවන්න.',
      icon: './icon-192.png',
      badge: './icon-192.png',
      data: { url: (payload.data && payload.data.url) || './' }
    };

    console.log('[Daily Word] Background message received:', payload);
    return self.registration.showNotification(title, options).then(() => {
      console.log('[Daily Word] Notification displayed successfully.');
    }).catch(error => {
      console.error('[Daily Word] Notification display failed:', error);
      throw error;
    });
  });
}

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const notificationData = event.notification.data || {};
  const targetUrl = new URL(notificationData.url || './', self.location.origin).href;

  event.waitUntil((async () => {
    const windows = await clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of windows) {
      if ('focus' in client) {
        await client.focus();
        if ('navigate' in client) await client.navigate(targetUrl);
        return;
      }
    }
    if (clients.openWindow) await clients.openWindow(targetUrl);
  })());
});
