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

app.get('/child-safety', (_req, res) => {
  res.type('html').send(`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Child Safety Standards (CSAE Policy) - Sweet Souls Matrimony</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; line-height: 1.65; color: #1e293b; background: #f8fafc; margin: 0; padding: 24px 16px; }
    .card { max-width: 820px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; padding: 32px; box-shadow: 0 4px 20px rgba(15, 23, 42, 0.05); }
    h1 { color: #0f172a; font-size: 26px; margin-top: 0; }
    h2 { color: #1e3a8a; font-size: 18px; margin-top: 24px; }
    .badge { display: inline-block; background: #eff6ff; color: #1d4ed8; font-weight: 600; font-size: 12px; padding: 4px 10px; border-radius: 999px; margin-bottom: 12px; }
    ul { padding-left: 20px; }
    li { margin-bottom: 8px; }
    .contact { background: #f1f5f9; border-radius: 12px; padding: 16px; margin-top: 24px; }
  </style>
</head>
<body>
  <main class="card">
    <span class="badge">Sweet Souls Matrimony</span>
    <h1>Child Safety Standards &amp; CSAE Prevention Policy</h1>
    <p>Sweet Souls Matrimony is strictly an <strong>18+ adult matrimonial platform</strong>. We enforce a zero-tolerance policy against Child Sexual Abuse and Exploitation (CSAE) and Child Sexual Abuse Material (CSAM) across our website, mobile application, and all user interactions.</p>

    <h2>1. Strict Age Verification (18+ Only)</h2>
    <ul>
      <li>Registration and use of Sweet Souls Matrimony are strictly limited to individuals aged 18 years or older.</li>
      <li>Any account suspected or found to belong to a minor is immediately suspended and permanently removed.</li>
    </ul>

    <h2>2. Zero Tolerance for CSAE &amp; CSAM</h2>
    <ul>
      <li>Uploading, sharing, soliciting, or transmitting any content depicting or promoting child sexual abuse or exploitation is strictly prohibited.</li>
      <li>We use automated and manual moderation, ID verification checks, and user reporting to detect and remove abusive accounts immediately.</li>
    </ul>

    <h2>3. In-App Reporting &amp; User Safety</h2>
    <ul>
      <li>Users can report any profile, message, or child safety concern directly inside the app using the profile <strong>Report</strong> option or through <strong>Customer Support &amp; Complaints</strong>.</li>
      <li>All safety reports are prioritized by our trust and safety team for immediate review and action.</li>
    </ul>

    <h2>4. Legal Compliance &amp; Reporting to Authorities</h2>
    <ul>
      <li>Sweet Souls Matrimony complies with all applicable regional and national child safety laws, including India's POCSO Act and Information Technology Act.</li>
      <li>Confirmed CSAM/CSAE incidents are preserved as required by law and reported promptly to relevant regional, national, and law enforcement authorities.</li>
    </ul>

    <div class="contact">
      <strong>Child Safety Point of Contact:</strong><br />
      Email: <a href="mailto:info@codtechitsolutions.com">info@codtechitsolutions.com</a> / <a href="mailto:sweetsoulsmatrimony69@gmail.com">sweetsoulsmatrimony69@gmail.com</a><br />
      Phone: +91 7989133869<br />
      Website: <a href="https://sweetsoulsmatrimony.in">https://sweetsoulsmatrimony.in</a>
    </div>
  </main>
</body>
</html>`);
});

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
