import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';

async function filesIn(directory, root = directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = await Promise.all(entries.map(async (entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return filesIn(path, root);
    return entry.isFile() ? [relative(root, path).split(sep).join('/')] : [];
  }));
  return files.flat();
}

export default function offlineBuild() {
  return {
    name: 'offline-build',
    apply: 'build',
    async writeBundle(options) {
      const directory = options.dir;
      if (!directory) throw new Error('Offline build requires an output directory');
      const worker = await readFile(new URL('./offline-worker.js', import.meta.url), 'utf8');
      const paths = (await filesIn(directory)).filter((path) => path !== 'sw.js').sort();
      if (!paths.includes('index.html')) throw new Error('Offline build requires index.html');
      const assets = await Promise.all(paths.map(async (path) => {
        const content = await readFile(join(directory, ...path.split('/')));
        return {
          path: path.split('/').map(encodeURIComponent).join('/'),
          integrity: `sha256-${createHash('sha256').update(content).digest('base64')}`,
        };
      }));
      const version = createHash('sha256').update(worker).update(JSON.stringify(assets)).digest('hex');
      const manifest = JSON.stringify({ version, assets });
      await writeFile(join(directory, 'sw.js'), worker.replace('/* OFFLINE_MANIFEST */ null', manifest));
    },
  };
}
