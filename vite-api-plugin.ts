import type { Plugin } from 'vite';
import chat from './api/chat';
import poem from './api/generate-poem';
import reflection from './api/reflection';

const routes = new Map([
  ['/api/chat', chat],
  ['/api/generate-poem', poem],
  ['/api/reflection', reflection],
]);

export function apiPlugin(): Plugin {
  return {
    name: 'local-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const path = req.url?.split('?')[0] ?? '';
        if (path === '/api/generate-interpretation') {
          res.writeHead(503, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Interpretacje wierszy są dostępne w archiwum aplikacji.' }));
          return;
        }
        const handle = routes.get(path);
        if (!handle) return next();

        await handle(req, res);
      });
    },
  };
}
