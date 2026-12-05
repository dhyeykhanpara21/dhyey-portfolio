import { defineConfig } from 'vite';
import fs from 'fs';
import path from 'path';

function segregatedPagesPlugin() {
  return {
    name: 'segregated-pages-rewrite',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        const urlPath = (req.url || '/').split('?')[0];
        if (urlPath.endsWith('.html') && urlPath !== '/index.html') {
          const candidate = path.join(process.cwd(), 'pages', urlPath.replace(/^\/+/, ''));
          if (fs.existsSync(candidate)) {
            req.url = `/pages${urlPath}`;
          }
        }
        next();
      });
    }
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
