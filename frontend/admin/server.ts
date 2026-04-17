import express from 'express';
import { createServer as createViteServer } from 'vite';
import { createProxyMiddleware } from 'http-proxy-middleware';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Proxy API requests to the real backend to bypass CORS
  // Automatically adds /api prefix to all requests
  const apiTarget = (process.env.VITE_API_BASE_URL || '').replace(/\/api\/?$/, '');
  app.use(
    '/api-proxy',
    createProxyMiddleware({
      target: apiTarget,
      changeOrigin: true,
      pathRewrite: {
        '^/': '/api/', // Since app.use('/api-proxy') strips the prefix, we rewrite the root to /api/
      },
      cookieDomainRewrite: "", 
      on: {
        proxyReq: (proxyReq, req, res) => {
          // console.log(`Proxying ${req.method} ${req.originalUrl} -> ${apiTarget}/api${req.url}`);
        },
      },
    })
  );

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
