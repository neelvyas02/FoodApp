import express from 'express';
import { createServer as createViteServer } from 'vite';

// Import our TS handlers
import signupHandler from './api/auth/signup.js';
import loginHandler from './api/auth/login.js';
import profileHandler from './api/restaurants/profile.js';
import ordersHandler from './api/orders/index.js';
import menuHandler from './api/menu/index.js';
import menuUploadHandler from './api/menu/upload.js';

async function createServer() {
  const app = express();
  app.use(express.json());

  // Simple adapter to make Express req/res act like VercelRequest/VercelResponse
  const wrap = (handler: any) => async (req: any, res: any) => {
    try {
      await handler(req, res);
    } catch (err: any) {
      console.error('Handler error:', err);
      if (!res.headersSent) {
        res.status(500).json({ error: 'Internal server error' });
      }
    }
  };

  // Mount API routes
  app.all('/api/auth/signup', wrap(signupHandler));
  app.all('/api/auth/login', wrap(loginHandler));
  app.all('/api/restaurants/profile', wrap(profileHandler));
  app.all('/api/orders', wrap(ordersHandler));
  app.all('/api/menu', wrap(menuHandler));
  app.all('/api/menu/upload', wrap(menuUploadHandler));

  // Create Vite server in middleware mode and configure the app type as 'spa'
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa',
  });

  // Use vite's connect instance as middleware
  app.use(vite.middlewares);

  const port = 3000;
  app.listen(port, () => {
    console.log(`\n\n========================================`);
    console.log(`🚀 RUNNABLE LINK: http://localhost:${port}`);
    console.log(`========================================\n\n`);
  });
}

createServer();
