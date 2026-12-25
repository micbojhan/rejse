import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import vm from 'node:vm';
import offlineBuild from './offline-build.js';

async function buildFixture(t) {
  const directory = await mkdtemp(join(process.cwd(), '.offline-test-'));
  t.after(() => rm(directory, { recursive: true, force: true }));
  await mkdir(join(directory, 'assets'));
  await writeFile(join(directory, 'index.html'), '<html>first</html>');
  await writeFile(join(directory, 'assets', 'app.js'), 'first');
  await writeFile(join(directory, 'asset name.txt'), 'public');
  const build = () => offlineBuild().writeBundle({ dir: directory });
  await build();
  return { directory, build, worker: () => readFile(join(directory, 'sw.js'), 'utf8') };
}

function runWorker(source, { failInstall = false } = {}) {
  const listeners = {};
  const prefix = `pak-og-afsted-offline-${encodeURIComponent('https://example.test/pakke/')}-`;
  const stores = new Map([
    [`${prefix}old`, new Map()],
    [`pak-og-afsted-offline-${encodeURIComponent('https://example.test/other/')}-old`, new Map()],
    ['other-app-cache', new Map()],
  ]);
  const requests = [];
  const caches = {
    async open(name) {
      if (!stores.has(name)) stores.set(name, new Map());
      const store = stores.get(name);
      return {
        async addAll(items) {
          requests.push(...items);
          if (failInstall) throw new Error('network failure');
          for (const item of items) store.set(item.url, `cached:${item.url}`);
        },
        async match(item) { return store.get(typeof item === 'string' ? item : item.url); },
      };
    },
    async keys() { return [...stores.keys()]; },
    async delete(name) { return stores.delete(name); },
  };
  vm.runInNewContext(source, {
    URL, Request, caches,
    fetch: async (request) => `network:${request.url}`,
    self: {
      registration: { scope: 'https://example.test/pakke/' },
      addEventListener: (type, listener) => { listeners[type] = listener; },
    },
  });
  async function lifecycle(type) {
    let promise;
    listeners[type]({ waitUntil(value) { promise = value; } });
    await promise;
  }
  async function request(url, mode = 'same-origin', method = 'GET') {
    let result;
    listeners.fetch({
      request: { url, mode, method },
      respondWith(value) { result = value; },
    });
    return result && await result;
  }
  return { lifecycle, request, requests, stores, prefix };
}

test('build includes every output with integrity and changes version when content changes', async (t) => {
  const fixture = await buildFixture(t);
  const first = await fixture.worker();
  const worker = runWorker(first);
  await worker.lifecycle('install');
  assert.deepEqual(worker.requests.map((request) => new URL(request.url).pathname).sort(), [
    '/pakke/asset%20name.txt', '/pakke/assets/app.js', '/pakke/index.html',
  ]);
  assert.ok(worker.requests.every((request) => request.integrity.startsWith('sha256-') && request.cache === 'reload'));
  await fixture.build();
  assert.equal(await fixture.worker(), first);
  await writeFile(join(fixture.directory, 'index.html'), '<html>second</html>');
  await fixture.build();
  assert.notEqual(await fixture.worker(), first);
});

test('install failure preserves the previous cache; activation only removes old app caches', async (t) => {
  const fixture = await buildFixture(t);
  const source = await fixture.worker();
  const failed = runWorker(source, { failInstall: true });
  await assert.rejects(failed.lifecycle('install'), /network failure/);
  assert.equal(failed.stores.size, 3);
  assert.equal(failed.stores.has(`${failed.prefix}old`), true);

  const worker = runWorker(source);
  await worker.lifecycle('install');
  await worker.lifecycle('activate');
  assert.equal(worker.stores.has(`${worker.prefix}old`), false);
  assert.equal(worker.stores.has(`pak-og-afsted-offline-${encodeURIComponent('https://example.test/other/')}-old`), true);
  assert.equal(worker.stores.has('other-app-cache'), true);
  assert.equal(worker.stores.size, 3);
});

test('offline navigation and known assets use the cached version within scope only', async (t) => {
  const fixture = await buildFixture(t);
  const worker = runWorker(await fixture.worker());
  await worker.lifecycle('install');
  assert.equal(await worker.request('https://example.test/pakke/?trip=1', 'navigate'), 'cached:https://example.test/pakke/index.html');
  assert.equal(await worker.request('https://example.test/pakke/assets/app.js'), 'cached:https://example.test/pakke/assets/app.js');
  assert.equal(await worker.request('https://example.test/pakke/assets/unknown.js'), undefined);
  assert.equal(await worker.request('https://example.test/pakke-other/', 'navigate'), undefined);
  assert.equal(await worker.request('https://other.test/pakke/', 'navigate'), undefined);
  assert.equal(await worker.request('https://example.test/pakke/', 'navigate', 'POST'), undefined);
});
