import { createReadStream, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createGzip } from 'node:zlib';

/**
 * A small static server that behaves like GitHub Pages: folders serve their index.html,
 * unknown addresses get 404.html, text is compressed. The build uses it to print the
 * PDFs, and the tests use it to check exactly the files that will be published.
 */

const types: Record<string, string> = {
  '.avif': 'image/avif',
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.pdf': 'application/pdf',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml',
};
const isText = (type: string) => /^text|json|xml/.test(type);

const root = join(import.meta.dirname, '../dist');

function findFile(path: string) {
  // `normalize` resolves "..", so nothing outside `dist` can be requested.
  const file = join(root, normalize(`/${path}`));
  const entry = statSync(file, { throwIfNoEntry: false });
  if (entry?.isFile()) return file;
  const index = join(file, 'index.html');
  return entry?.isDirectory() && statSync(index, { throwIfNoEntry: false }) ? index : null;
}

export async function serve(port = 0) {
  const server = createServer((request, response) => {
    const { pathname } = new URL(request.url ?? '/', 'http://localhost');
    let file: string | null = null;
    try {
      file = findFile(decodeURIComponent(pathname));
    } catch {
      // A malformed address is simply not found.
    }
    const found = file ?? join(root, '404.html');
    const type = types[extname(found)] ?? 'application/octet-stream';
    const zip = isText(type) && /gzip/.test(request.headers['accept-encoding'] ?? '');
    response.writeHead(file ? 200 : 404, {
      'Content-Type': type,
      'Cache-Control': 'max-age=600',
      ...(zip ? { 'Content-Encoding': 'gzip', Vary: 'Accept-Encoding' } : {}),
    });
    const content = createReadStream(found);
    if (zip) content.pipe(createGzip()).pipe(response);
    else content.pipe(response);
  });
  await new Promise<void>((resolve) => server.listen(port, '127.0.0.1', resolve));
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('The server did not start.');
  return { url: `http://127.0.0.1:${address.port}`, close: () => server.close() };
}

// Started directly: npm run preview
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const { url } = await serve(Number(process.env['PORT'] ?? 4321));
  console.log(`Serving dist/ at ${url}`);
}
