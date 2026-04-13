import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path';
import { pathToFileURL } from 'url';

// Simple Vite plugin to emulate Vercel's serverless function locally
const vercelApiPlugin = () => ({
  name: 'vercel-api-plugin',
  configureServer(server) {
    server.middlewares.use('/api/generate', (req, res) => {
      let body = '';
      req.on('data', chunk => { body += chunk.toString(); });
      req.on('end', async () => {
        try {
          if (body) req.body = JSON.parse(body);
          
          res.status = (code) => {
            res.statusCode = code;
            return res;
          };
          res.json = (data) => {
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify(data));
          };
          
          // dynamic import bypasses module caching for development
          const apiPath = path.resolve(process.cwd(), 'api', 'generate.js');
          const handlerResponse = await import(`${pathToFileURL(apiPath).href}?update=${Date.now()}`);
          await handlerResponse.default(req, res);
        } catch (e) {
          console.error('Local API Plugin Error:', e);
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: e.message }));
        }
      });
    });
  }
});

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Load env file based on `mode` in the current working directory.
  // Set the third parameter to '' to load all env regardless of the `VITE_` prefix.
  const env = loadEnv(mode, process.cwd(), '');
  
  // Inject env into process.env for the node serverless function proxy
  process.env = { ...process.env, ...env };

  return {
    plugins: [react(), vercelApiPlugin()],
  }
})
