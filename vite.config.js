import { defineConfig } from 'vite';

// Fetch timeout for CORS proxy (ms)
const PROXY_TIMEOUT = 30000;

export default defineConfig({
  server: {
    port: 8080,
    open: true
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true
  },
  plugins: [
    {
      name: 'cors-proxy',
      configureServer(server) {
        server.middlewares.use(async (req, res, next) => {
          // Handle CORS proxy requests
          if (req.url?.startsWith('/cors-proxy?url=')) {
            try {
              const url = new URL(req.url, 'http://localhost');
              const targetUrl = url.searchParams.get('url');

              if (!targetUrl) {
                res.statusCode = 400;
                res.end('Missing url parameter');
                return;
              }

              console.log('[CORS Proxy] Fetching:', targetUrl);

              // Fetch from target URL with timeout
              const controller = new AbortController();
              const timeoutId = setTimeout(() => controller.abort(), PROXY_TIMEOUT);

              const response = await fetch(targetUrl, {
                signal: controller.signal,
                headers: {
                  'User-Agent': 'LinkedArt-Visualizer/1.0'
                }
              });
              clearTimeout(timeoutId);

              // Add CORS headers
              res.setHeader('Access-Control-Allow-Origin', '*');
              res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');

              // Set content type
              const contentType = response.headers.get('content-type');
              if (contentType) {
                res.setHeader('Content-Type', contentType);
              }

              // Pipe response
              const data = await response.text();
              res.end(data);

            } catch (error) {
              clearTimeout(timeoutId);
              if (error.name === 'AbortError') {
                res.statusCode = 504;
                res.setHeader('Access-Control-Allow-Origin', '*');
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify({ error: `Gateway timeout after ${PROXY_TIMEOUT}ms` }));
                return;
              }
              res.statusCode = 500;
              res.setHeader('Access-Control-Allow-Origin', '*');
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: error.message }));
            }
          } else {
            next();
          }
        });
      }
    }
  ]
});
