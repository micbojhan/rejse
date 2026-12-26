export function registerOffline() {
  if (import.meta.env.PROD && 'serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`, { updateViaCache: 'none' })
        .catch((error) => console.warn('Offline-adgang kunne ikke aktiveres:', error));
    });
  }
}

function waitForWorker(worker, successState, start) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => finish(new Error('Opdateringen tog for lang tid. Prøv igen.')), 30000);
    let finished = false;
    function finish(error) {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      worker.removeEventListener('statechange', check);
      if (error) reject(error);
      else resolve();
    }
    function check() {
      if (worker.state === successState || (successState === 'installed' && worker.state === 'activated')) finish();
      else if (worker.state === 'redundant') finish(new Error('Den nye version kunne ikke installeres.'));
    }
    worker.addEventListener('statechange', check);
    check();
    if (!finished && start) {
      try {
        start();
      } catch (error) {
        finish(error);
      }
    }
  });
}

function refreshWorkerCache(worker, MessageChannelClass) {
  return new Promise((resolve, reject) => {
    const channel = new MessageChannelClass();
    const timer = setTimeout(() => finish(new Error('Opdateringen tog for lang tid. Prøv igen.')), 30000);
    function finish(error) {
      clearTimeout(timer);
      channel.port1.close();
      channel.port2.close();
      if (error) reject(error);
      else resolve();
    }
    channel.port1.onmessage = event => {
      if (event.data?.ok === true) finish();
      else finish(new Error('Appens offline-filer kunne ikke opdateres. Prøv igen, når du har internet.'));
    };
    try {
      worker.postMessage({ type: 'REFRESH_OFFLINE_CACHE' }, [channel.port2]);
    } catch (error) {
      finish(error);
    }
  });
}

export async function refreshOfflineApp({ serviceWorker, scope, online, MessageChannelClass = MessageChannel }) {
  if (!online) throw new Error('Du skal være online for at opdatere appen.');
  if (!serviceWorker) throw new Error('Din browser understøtter ikke appens offline-opdatering.');
  const registration = await serviceWorker.getRegistration(scope);
  if (!registration || registration.scope !== scope) {
    throw new Error('Offline-opdatering er ikke klar. Genindlæs siden, og prøv igen.');
  }
  const scriptUrl = new URL('sw.js', scope).href;
  function checkWorker(worker) {
    if (worker && worker.scriptURL !== scriptUrl) {
      throw new Error('Appens offline-opdatering kunne ikke identificeres.');
    }
  }
  checkWorker(registration.active);
  checkWorker(registration.waiting);
  checkWorker(registration.installing);
  try {
    await registration.update();
  } catch (error) {
    throw new Error('Appen kunne ikke hente en opdatering. Kontrollér din internetforbindelse, og prøv igen.', { cause: error });
  }
  checkWorker(registration.installing);
  if (registration.installing) await waitForWorker(registration.installing, 'installed');
  if (registration.waiting) {
    const worker = registration.waiting;
    checkWorker(worker);
    await waitForWorker(worker, 'activated', () => worker.postMessage({ type: 'ACTIVATE_UPDATE' }));
  } else {
    if (!registration.active) throw new Error('Offline-opdatering er ikke klar. Genindlæs siden, og prøv igen.');
    checkWorker(registration.active);
    await refreshWorkerCache(registration.active, MessageChannelClass);
  }
}
