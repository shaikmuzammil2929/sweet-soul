import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'node:path';
import fs from 'node:fs';
import { initDatabase } from './db.js';
import { initRedis } from './redis.js';
import authRoutes from './routes/auth.js';
import sectionRoutes from './routes/sections.js';
import planRoutes from './routes/plans.js';
import keyRoutes from './routes/keys.js';
import paymentRoutes from './routes/payments.js';
import monitoringRoutes from './routes/monitoring.js';
import platformRoutes from './routes/platform.js';
import userAuthRoutes from './routes/userAuth.js';
import userProfileRoutes from './routes/userProfile.js';
import matrimonyRoutes from './routes/matrimony.js';
import staffRoutes from './routes/staff.js';
import messagingRoutes from './routes/messaging.js';
import supportRoutes from './routes/support.js';

initDatabase();
initRedis();

const app = express();
const PORT = Number(process.env.PORT) || 4000;

app.use(cors());
app.use(express.json({ limit: '5mb' }));
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  next();
});

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'sweet-souls-backend', timestamp: new Date().toISOString() });
});

// Public & Admin API routes
app.use('/api/admin', authRoutes);
app.use('/api/sections', sectionRoutes);
app.use('/api/plans', planRoutes);
app.use('/api/admin/integrations', keyRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/admin/monitoring', monitoringRoutes);
app.use('/api/platform', platformRoutes);
app.use('/api/user/auth', userAuthRoutes);
app.use('/api/user', userProfileRoutes);
app.use('/api/matrimony', matrimonyRoutes);
app.use('/api', matrimonyRoutes); // Exposes /api/sync directly alongside /api/matrimony/sync
app.use('/api/staff', staffRoutes);
app.use('/api/messaging', messagingRoutes);
app.use('/api/support', supportRoutes);

// Serve built frontend in production if dist/ exists (non-Vercel)
const distDir = path.resolve(process.cwd(), 'dist');
if (!process.env.VERCEL && fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('/{*splat}', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Sweet Souls backend running on http://localhost:${PORT}`);
  });
}

export default app;
