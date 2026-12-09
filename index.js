// Simple server for Vercel deployment
const http = require('http');
const fs = require('fs');
const path = require('path');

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

  if (relPath.endsWith('.html') && !relPath.includes('/')) {
    const pageCandidate = path.join(process.cwd(), 'pages', relPath);
    if (fs.existsSync(pageCandidate) && fs.statSync(pageCandidate).isFile()) {
      return pageCandidate;
    }
  }

  return rootCandidate;
}

const server = http.createServer((req, res) => {
  const rawUrl = req.url || '/';
  const cleanUrl = rawUrl.split('?')[0];
  const query = rawUrl.includes('?') ? '?' + rawUrl.split('?').slice(1).join('?') : '';

  if (req.method === 'GET' && cleanUrl.endsWith('.html')) {
    const slug = cleanUrl === '/index.html' ? '/' : cleanUrl.slice(0, -5);
    res.writeHead(301, { Location: slug + query });
    res.end();
    return;
  }

  const filePath = resolveFilePath(req.url);
  const extname = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[extname] || 'application/octet-stream';

  fs.readFile(filePath, (err, content) => {
    if (err) {
      if (err.code === 'ENOENT') {
        res.writeHead(404);
        res.end('404 Not Found');
      } else {
        res.writeHead(500);
        res.end('500 Internal Server Error');
      }
    } else {
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(content);
    }
  });
});

const port = process.env.PORT || 3000;
server.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
