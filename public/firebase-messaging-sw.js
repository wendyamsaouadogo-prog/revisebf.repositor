importScripts('https://www.gstatic.com/firebasejs/10.12.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.0/firebase-messaging-compat.js');

firebase.initializeApp(Object.fromEntries(new URL(self.location).searchParams));
const messaging = firebase.messaging();

// Affiche la notification dans la barre de notification (avec le son du téléphone).
messaging.onBackgroundMessage((payload) => {
  const n = payload.notification || {};
  if (payload.notification) return; // déjà affichée automatiquement par Firebase
  self.registration.showNotification(n.title || 'RéviseBF', {
    body: n.body || '',
    icon: '/icon-192.png',
    badge: '/icon-192.png',
    vibrate: [200, 100, 200],
    silent: false,
  });
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(clients.openWindow('/'));
});
