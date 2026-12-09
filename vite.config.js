import { defineConfig } from 'vite';
import fs from 'fs';
import path from 'path';

function segregatedPagesPlugin() {
  const applyMiddleware = (middlewares, baseDir, prefix) => {
    middlewares.use((req, res, next) => {
      const rawUrl = req.url || '/';
      const qIdx = rawUrl.indexOf('?');
      const urlPath = qIdx >= 0 ? rawUrl.slice(0, qIdx) : rawUrl;
      const query = qIdx >= 0 ? rawUrl.slice(qIdx) : '';

      if (req.method === 'GET' && urlPath.endsWith('.html')) {
        const cleanTarget = urlPath === '/index.html' ? '/' : urlPath.slice(0, -5);
        res.statusCode = 301;
        res.setHeader('Location', cleanTarget + query);
        res.end();
        return;
      }

      const slug = urlPath.replace(/^\/+|\/+$/g, '');
      if (slug && !path.extname(slug) && !slug.includes('/')) {
        const candidate = path.join(baseDir, `${slug}.html`);
        if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
          req.url = `${prefix}/${slug}.html${query}`;
        }
      }
      next();
    });
  };

  return {
    name: 'segregated-pages-rewrite',
    configureServer(server) {
      applyMiddleware(server.middlewares, path.join(process.cwd(), 'pages'), '/pages');
    },
    configurePreviewServer(server) {
      applyMiddleware(server.middlewares, path.join(process.cwd(), 'dist'), '');
    },
  };
}

export default defineConfig({
  plugins: [segregatedPagesPlugin()],
  build: {
    rollupOptions: {
      input: {
        main: 'index.html',
        about: 'pages/about.html',
        skills: 'pages/skills.html',
        certificates: 'pages/certificates.html',
        projects: 'pages/projects.html',
        experience: 'pages/experience.html',
        contact: 'pages/contact.html',
        glowing: 'demos/glowing-demo.html',
        projectCardDemo: 'demos/project-card-demo.html'
      }
    },
    outDir: 'dist'
  },
  server: {
    port: 3000,
    open: true
  }
});
