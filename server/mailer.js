import nodemailer from 'nodemailer';
import { db } from './db.js';

function createTransporter() {
  const host = (process.env.SMTP_HOST || 'smtp.gmail.com').trim();
  const port = Number(process.env.SMTP_PORT) || 465;
  const user = (process.env.SMTP_USER || '').trim();
  const pass = (process.env.SMTP_PASSWORD || '').trim();

  if (!user || !pass) {
    return null;
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
}

function logEmail(to, subject, template, status, messageId = '', error = '') {
  try {
    db.prepare(`
      INSERT INTO email_logs (to_email, subject, template, status, message_id, error)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(to, subject, template, status, messageId, error);
  } catch (err) {
    console.error('Failed to write email_logs:', err.message);
  }
}

export async function sendMail({ to, subject, html, template = 'general' }) {
  const transporter = createTransporter();
  if (!transporter) {
    const errMsg = 'SMTP_USER or SMTP_PASSWORD is not configured';
    logEmail(to, subject, template, 'failed', '', errMsg);
    throw new Error(errMsg);
  }

  const fromName = process.env.SMTP_FROM_NAME || 'Sweet Soul';
  const fromEmail = process.env.SMTP_FROM_EMAIL || process.env.SMTP_USER;

  try {
    const info = await transporter.sendMail({
      from: `"${fromName}" <${fromEmail}>`,
      to,
      subject,
      html,
    });
    logEmail(to, subject, template, 'sent', info.messageId || '');
    return { ok: true, messageId: info.messageId };
  } catch (err) {
    logEmail(to, subject, template, 'failed', '', err.message);
    throw err;
  }
}

export async function sendOtpEmail(to, name, otp, purpose = 'Verification') {
  const subject = `${otp} is your Sweet Soul Matrimony ${purpose} OTP`;
  const html = `
    <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 520px; margin: 0 auto; background: #fdf4fa; padding: 24px; border-radius: 20px; border: 1px solid #f5cde3;">
      <div style="text-align: center; padding-bottom: 16px;">
        <h1 style="margin: 0; color: #0c1f57; font-size: 22px;">Sweet Souls <span style="color: #ec0075;">Matrimony</span></h1>
        <p style="margin: 4px 0 0; color: #556; font-size: 13px;">Find Your Perfect Life Partner</p>
      </div>
      <div style="background: #ffffff; padding: 24px; border-radius: 16px; box-shadow: 0 4px 14px rgba(12,31,87,0.06);">
        <p style="margin: 0 0 12px; color: #0c1f57; font-size: 15px;">Hello <strong>${name || 'Member'}</strong>,</p>
        <p style="margin: 0 0 18px; color: #334155; font-size: 14px; line-height: 1.5;">
          Use the One-Time Password (OTP) below to complete your <strong>${purpose}</strong> on Sweet Souls Matrimony. This code is valid for 10 minutes.
        </p>
        <div style="text-align: center; margin: 20px 0;">
          <span style="display: inline-block; background: linear-gradient(90deg, #e1006f, #ff238f); color: #ffffff; font-size: 28px; font-weight: 800; letter-spacing: 8px; padding: 12px 28px; border-radius: 14px;">
            ${otp}
          </span>
        </div>
        <p style="margin: 0; color: #64748b; font-size: 12px;">If you did not request this OTP, you can safely ignore this email.</p>
      </div>
    </div>
  `;
  return sendMail({ to, subject, html, template: 'otp' });
}

export async function sendResetPasswordEmail(to, name, resetUrl) {
  const subject = 'Reset Your Sweet Souls Matrimony Password';
  const html = `
    <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 520px; margin: 0 auto; background: #fdf4fa; padding: 24px; border-radius: 20px; border: 1px solid #f5cde3;">
      <div style="text-align: center; padding-bottom: 16px;">
        <h1 style="margin: 0; color: #0c1f57; font-size: 22px;">Sweet Souls <span style="color: #ec0075;">Matrimony</span></h1>
      </div>
      <div style="background: #ffffff; padding: 24px; border-radius: 16px; box-shadow: 0 4px 14px rgba(12,31,87,0.06);">
        <p style="margin: 0 0 12px; color: #0c1f57; font-size: 15px;">Hello <strong>${name || 'Member'}</strong>,</p>
        <p style="margin: 0 0 18px; color: #334155; font-size: 14px; line-height: 1.5;">
          We received a request to reset your password. Click the button below to set a new password (this link expires in 30 minutes and can be used once):
        </p>
        <div style="text-align: center; margin: 24px 0;">
          <a href="${resetUrl}" style="display: inline-block; background: linear-gradient(90deg, #e1006f, #ff238f); color: #ffffff; text-decoration: none; font-size: 15px; font-weight: 700; padding: 13px 28px; border-radius: 999px;">
            Reset Password
          </a>
        </div>
        <p style="margin: 0 0 8px; color: #64748b; font-size: 12px;">Or copy this link into your browser:</p>
        <p style="margin: 0; word-break: break-all; color: #0a4bb5; font-size: 12px;">${resetUrl}</p>
      </div>
    </div>
  `;
  return sendMail({ to, subject, html, template: 'forgot_password' });
}

export async function sendWelcomeEmail(to, name, memberId) {
  const subject = 'Welcome to Sweet Souls Matrimony!';
  const html = `
    <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 520px; margin: 0 auto; background: #fdf4fa; padding: 24px; border-radius: 20px; border: 1px solid #f5cde3;">
      <div style="background: #ffffff; padding: 24px; border-radius: 16px;">
        <h2 style="margin: 0 0 10px; color: #0c1f57;">Welcome, ${name}! 🎉</h2>
        <p style="color: #334155; font-size: 14px; line-height: 1.5;">
          Your Sweet Souls Matrimony account is ready. Your Member ID is <strong style="color: #ec0075;">${memberId}</strong>.
        </p>
      </div>
    </div>
  `;
  return sendMail({ to, subject, html, template: 'welcome' });
}
