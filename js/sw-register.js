export function registerServiceWorker(scriptUrl = './sw.js') {
  // Frühzeitiger Ausstieg, falls der Browser keinen Service worker unterstützt
  if (!('serviceWorker' in navigator)) return;

  // Erst registrieren, wenn alles geladen ist
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(scriptUrl).catch((err) => {
      console.error('Service Worker Registrierung fehlgeschlagen:', err);
    });
  });
}
