import { defineConfig } from 'vite';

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

              // Fetch from target URL
              const response = await fetch(targetUrl, {
                headers: {
                  'User-Agent': 'LinkedArt-Visualizer/1.0'
                }
              });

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
              console.error('[CORS Proxy] Error:', error);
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
