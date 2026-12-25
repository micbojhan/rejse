export function registerOffline() {
  if (import.meta.env.PROD && 'serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`)
        .catch((error) => console.warn('Offline-adgang kunne ikke aktiveres:', error));
    });
  }
}
