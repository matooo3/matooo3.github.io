import { createServer } from 'node:http';
import { createReadStream, readFileSync, realpathSync, statSync } from 'node:fs';
import { resolve, extname, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = realpathSync.native(fileURLToPath(new URL('../', import.meta.url)));
const args = process.argv.slice(2);
const port = args.includes('--port') ? Number(args[args.indexOf('--port') + 1]) : 4173;
const host = (args.includes('--host') && args[args.indexOf('--host') + 1]) || '127.0.0.1';
const localNames = ['localhost', '127.0.0.1', '::1'];
const mime = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.json': 'application/json',
  '.apk': 'application/vnd.android.package-archive',
  '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4'
};

function publicPath(pathname) {
  const decoded = decodeURIComponent(pathname);
  if (!decoded.startsWith('/') || /[\\:\x00-\x1f]|\/\//.test(decoded)) return null;
  const parts = decoded.split('/');
  if (parts.some(part => part.startsWith('.') || /[. ]$/.test(part))) return null;
  if (/^\/(?:artifacts|node_modules|scripts)(?:\/|$)/i.test(decoded)) return null;
  if (decoded.endsWith('.json') && !['/data/archive-manifest.json', '/archiv/connect/manifest.json'].includes(decoded)) return null;
  if (/^\/data\//i.test(decoded) && decoded !== '/data/archive-manifest.json') return null;
  if (decoded.endsWith('.apk') && !/^\/downloads\/(RepCounter|GemCalculator)\.apk$/.test(decoded)) return null;

  const path = resolve(root, '.' + decoded);
  // Check the filesystem target as well, including Windows directory junctions.
  if (path !== root && !path.startsWith(root + sep)) return null;
  if (relative(path, realpathSync.native(path)) !== '') return null;
  return path;
}

const notFound = readFileSync(publicPath('/404.html'));

function sendFile(req, res, path) {
  const type = mime[extname(path)];
  const stat = statSync(path);
  if (!type || !stat.isFile()) {
    res.writeHead(404).end();
    return;
  }
  if (extname(path) === '.apk') res.setHeader('Content-Disposition', 'attachment');
  res.writeHead(200, { 'Content-Type': type, 'Content-Length': stat.size });
  if (req.method === 'HEAD') res.end();
  else createReadStream(path).on('error', () => res.destroy()).pipe(res);
}

createServer((req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Cache-Control', 'no-cache');
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }
  if (localNames.includes(host) && !/^(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i.test(req.headers.host)) {
    res.writeHead(403).end();
    return;
  }
  try {
    const url = new URL(req.url, 'http://localhost');
    if (url.origin !== 'http://localhost' || !req.url.startsWith('/')) {
      res.writeHead(400).end();
      return;
    }
    let path = publicPath(url.pathname);
    if (!path) {
      res.writeHead(404).end();
      return;
    }
    if (statSync(path).isDirectory()) {
      if (!url.pathname.endsWith('/')) {
        res.writeHead(301, { Location: url.pathname + '/' + url.search }).end();
        return;
      }
      path = publicPath(url.pathname + 'index.html');
      if (!path) {
        res.writeHead(404).end();
        return;
      }
    }
    sendFile(req, res, path);
  } catch {
    res.writeHead(404, { 'Content-Type': mime['.html'], 'Content-Length': notFound.length });
    res.end(req.method === 'HEAD' ? undefined : notFound);
  }
}).listen(port, host, () => console.log('Portfolio preview: http://' + host + ':' + port));
