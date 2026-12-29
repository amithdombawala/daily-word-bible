// FCM messages are handled directly from the PushEvent. This avoids relying
// on Firebase's compat worker initialization on Android installed PWAs.
// The page still uses Firebase Messaging to create and refresh the FCM token.

// Offline app shell. The app's Bible verses are bundled in app.js.
const STATIC_CACHE = 'dailyword-offline-v105';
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
  './related-verses-si.js',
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

  // Refresh the generated daily scene online, with an offline cached fallback.
  if (url.origin === self.location.origin && url.pathname.endsWith('/daily-scene.png')) {
    event.respondWith((async () => {
      const cache = await caches.open(STATIC_CACHE);
      try {
        const fresh = await fetch(request, { cache: 'no-store' });
        if (fresh && fresh.ok) { await cache.put('./daily-scene.png', fresh.clone()); return fresh; }
      } catch (error) { console.warn('[Daily Word] Daily scene refresh unavailable; using cached image.', error); }
      const fallback = await cache.match('./daily-scene.png');
      if (fallback) return fallback;
      return new Response('', { status: 404 });
    })());
    return;
  }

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

  // Reading-plan data changes independently from app.js. Use network-first so
  // installed mobile PWAs do not keep an older six-month module from cache.
  if (url.origin === self.location.origin && /reading-plan-2027(?:-\d{2})?\.js$/.test(url.pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(STATIC_CACHE);
      try {
        const fresh = await fetch(request, { cache: 'no-store' });
        if (fresh && fresh.ok) {
          await cache.put(request, fresh.clone());
          return fresh;
        }
      } catch (error) {
        console.warn('[Daily Word] Reading-plan update unavailable; using cached data.', error);
      }
      const fallback = await cache.match(request) || await cache.match(url.pathname);
      if (fallback) return fallback;
      throw new Error('Daily Word reading-plan data is unavailable.');
    })());
    return;
  }

  // Always prefer the live application JavaScript. The old cache-first
  // handler ignored query strings, so a new app.js?v=... could still receive
  // stale code and miss newly added click handlers.
  if (url.origin === self.location.origin && url.pathname.endsWith('/app.js')) {
    event.respondWith((async () => {
      const cache = await caches.open(STATIC_CACHE);
      try {
        const fresh = await fetch(request, { cache: 'no-store' });
        if (fresh && fresh.ok) {
          await cache.put('./app.js', fresh.clone());
          return fresh;
        }
      } catch (error) {
        console.warn('[Daily Word] Live app.js unavailable; using offline copy.', error);
      }
      const fallback = await cache.match('./app.js');
      if (fallback) return fallback;
      throw new Error('Daily Word app.js is unavailable.');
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

self.addEventListener('push', event => {
  event.waitUntil((async () => {
    let payload = {};
    try {
      payload = event.data ? event.data.json() : {};
    } catch (error) {
      console.warn('[Daily Word] Push payload was not JSON:', error);
      payload = { notification: { body: event.data ? event.data.text() : '' } };
    }

    const notification = payload.notification || payload.webpush?.notification || {};
    const data = payload.data || {};
    const title = notification.title || data.title || 'Daily Word · දිනපතා දේව වචනය';
    const body = notification.body || data.body || 'අද දවසේ බයිබල් පදය කියවීමට Daily Word විවෘත කරන්න.';
    const icon = notification.icon || './icon-192.png';
    const badge = notification.badge || './icon-192.png';
    const targetUrl = data.url || notification.click_action || './';

    console.log('[Daily Word] Push event received; displaying notification.');
    await self.registration.showNotification(title, {
      body,
      icon,
      badge,
      tag: data.tag || 'daily-word-' + Date.now(),
      data: { url: targetUrl },
      renotify: false
    });
    console.log('[Daily Word] Push notification displayed.');
  })().catch(error => {
    console.error('[Daily Word] Push notification display failed:', error);
  }));
});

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
