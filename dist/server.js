// Simple server to serve the portfolio locally and avoid CORS issues
const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');

const PORT = 3000;
let credlyCache = { ts: 0, body: null };

const MIME_TYPES = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

function resolveFilePath(reqUrl) {
  const cleanUrl = decodeURIComponent((reqUrl || '/').split('?')[0]);
  const relPath = cleanUrl === '/' ? 'index.html' : cleanUrl.replace(/^\/+|\/+$/g, '');
  const rootCandidate = path.join(process.cwd(), relPath);
  if (fs.existsSync(rootCandidate) && fs.statSync(rootCandidate).isFile()) {
    return rootCandidate;
  }

  // Resolve clean extensionless routes (e.g. /skills -> pages/skills.html or skills.html)
  if (!path.extname(relPath) && !relPath.includes('/')) {
    const pageHtml = path.join(process.cwd(), 'pages', `${relPath}.html`);
    if (fs.existsSync(pageHtml) && fs.statSync(pageHtml).isFile()) {
      return pageHtml;
    }
    const rootHtml = path.join(process.cwd(), `${relPath}.html`);
    if (fs.existsSync(rootHtml) && fs.statSync(rootHtml).isFile()) {
      return rootHtml;
    }
  }

  // Fallback for direct pages/*.html lookup
  if (relPath.endsWith('.html') && !relPath.includes('/')) {
    const pageCandidate = path.join(process.cwd(), 'pages', relPath);
    if (fs.existsSync(pageCandidate) && fs.statSync(pageCandidate).isFile()) {
      return pageCandidate;
    }
  }

  return rootCandidate;
}

const server = http.createServer((req, res) => {
  console.log(`Request received: ${req.method} ${req.url}`);

  const rawUrl = req.url || '/';
  const cleanUrl = rawUrl.split('?')[0];
  const query = rawUrl.includes('?') ? '?' + rawUrl.split('?').slice(1).join('?') : '';

  // Redirect .html page URLs to clean extensionless URLs (matches Vercel cleanUrls)
  if (req.method === 'GET' && cleanUrl.endsWith('.html')) {
    const slug = cleanUrl === '/index.html' ? '/' : cleanUrl.slice(0, -5);
    res.writeHead(301, { Location: slug + query });
    res.end();
    return;
  }
  if (cleanUrl === '/api/credly') {
    if (credlyCache.body && Date.now() - credlyCache.ts < 300000) {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(credlyCache.body);
      return;
    }
    const upstream = https.get(
      'https://www.credly.com/users/dhyey-khanpara/badges.json',
      { headers: { 'User-Agent': 'Mozilla/5.0' }, timeout: 3000 },
      (upRes) => {
        let raw = '';
        upRes.on('data', (chunk) => (raw += chunk));
        upRes.on('end', () => {
          if (upRes.statusCode === 200) {
            credlyCache = { ts: Date.now(), body: raw };
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(raw);
          } else {
            res.writeHead(upRes.statusCode || 502);
            res.end('{}');
          }
        });
      }
    );
    upstream.on('timeout', () => upstream.destroy());
    upstream.on('error', () => {
      if (!res.headersSent) {
        res.writeHead(502);
        res.end('{}');
      }
    });
    return;
  }

  const filePath = resolveFilePath(req.url);
  const extname = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[extname] || 'application/octet-stream';

  fs.readFile(filePath, (err, content) => {
    if (err) {
      if (err.code === 'ENOENT') {
        console.log(`File not found: ${filePath}`);
        res.writeHead(404);
        res.end('404 Not Found');
      } else {
        console.log(`Server error: ${err.code}`);
        res.writeHead(500);
        res.end('500 Internal Server Error');
      }
    } else {
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(content);
    }
  });
});

server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}/`);
  console.log('Press Ctrl+C to stop the server');
});
