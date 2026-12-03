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

const messaging = firebase.messaging();

messaging.onBackgroundMessage(payload => {
  const title = payload.notification?.title || 'Daily Word';
  const options = {
    body: payload.notification?.body || 'අද දවසේ දේව වචනය කියවන්න.',
    icon: './icon-192.png',
    badge: './icon-192.png',
    data: { url: payload.data?.url || './' }
  };

  console.log('[Daily Word] Background message received:', payload);
  return self.registration.showNotification(title, options).then(() => {
    console.log('[Daily Word] Notification displayed successfully.');
  }).catch(error => {
    console.error('[Daily Word] Notification display failed:', error);
    throw error;
  });
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const targetUrl = new URL(event.notification.data?.url || './', self.location.origin).href;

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

self.addEventListener("install", event => {
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  event.respondWith(fetch(event.request).catch(() => caches.match(event.request)));
});
