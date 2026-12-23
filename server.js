'use strict';

const http = require('http');
const fs = require('fs');
const fsp = require('fs/promises');
const path = require('path');

const ROOT_DIR = __dirname;

// Zero-dependency .env loader for local development
function loadEnvFile() {
  const envPath = path.join(ROOT_DIR, '.env');
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, 'utf8');
  content.split(/\r?\n/).forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) return;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex === -1) return;
    const key = trimmed.slice(0, eqIndex).trim();
    let value = trimmed.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (process.env[key] === undefined) {
      process.env[key] = value;
    }
  });
}

loadEnvFile();

const apiRoutes = {
  '/api/health': require('./api/health'),
  '/api/profile': require('./api/profile'),
  '/api/projects': require('./api/projects'),
  '/api/contact': require('./api/contact'),
  '/api/messages': require('./api/messages')
};

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8'
};

const PUBLIC_FILES = new Set([
  'index.html',
  'admin.html',
  'styles.css',
  'script.js',
  'admin.js'
]);

async function serveStatic(req, res, pathname) {
  let target = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  if (target === 'admin') target = 'admin.html';

  // Only serve explicitly allowlisted public frontend files (plus /assets/* if added later)
  const resolved = path.resolve(ROOT_DIR, target);
  if (!resolved.startsWith(ROOT_DIR + path.sep)) {
    res.statusCode = 403;
    res.end('Forbidden');
    return;
  }

  const isAllowedRootFile = PUBLIC_FILES.has(target);
  const isAssetFile = target.startsWith('assets/') && !target.includes('..');

  if (!isAllowedRootFile && !isAssetFile) {
    res.statusCode = 404;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.end('Not Found');
    return;
  }

  try {
    const data = await fsp.readFile(resolved);
    const ext = path.extname(resolved).toLowerCase();
    res.statusCode = 200;
    res.setHeader('Content-Type', MIME_TYPES[ext] || 'application/octet-stream');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.end(data);
  } catch (err) {
    if (err && err.code === 'ENOENT') {
      res.statusCode = 404;
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.end('Not Found');
      return;
    }
    res.statusCode = 500;
    res.end('Internal Server Error');
  }
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const pathname = url.pathname.replace(/\/+$/, '') || '/';

  if (apiRoutes[pathname]) {
    try {
      await apiRoutes[pathname](req, res);
    } catch (err) {
      console.error(`Error in ${pathname}:`, err);
      if (!res.headersSent) {
        res.statusCode = 500;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(JSON.stringify({ ok: false, error: 'Internal server error.' }));
      }
    }
    return;
  }

  if (pathname.startsWith('/api/')) {
    res.statusCode = 404;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify({ ok: false, error: 'API route not found.' }));
    return;
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.statusCode = 405;
    res.end('Method Not Allowed');
    return;
  }

  await serveStatic(req, res, pathname);
});

const PORT = Number(process.env.PORT) || 3000;
server.listen(PORT, () => {
  console.log(`\n  Sabir Hussain Portfolio running at: http://localhost:${PORT}`);
  console.log(`  Admin Inbox available at:           http://localhost:${PORT}/admin`);
  console.log(`  Health API endpoint:                http://localhost:${PORT}/api/health\n`);
});
