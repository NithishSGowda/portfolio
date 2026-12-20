import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import User from '../models/User.js';
import { authMiddleware } from '../middleware/auth.js';
import { createTransporter, getAdminEmail, isSmtpConfigured } from '../utils/mailer.js';

const router = express.Router();

// In-memory OTP store (hashed, 5-minute TTL, max 5 attempts)
const otpState = {
  hash: null,
  expiresAt: 0,
  attempts: 0,
  lastSentAt: 0
};

function hashOtp(otp) {
  return crypto.createHash('sha256').update(String(otp)).digest('hex');
}

function maskEmail(email) {
  const [user, domain] = String(email || '').split('@');
  if (!user || !domain) return email;
  const visible = user.slice(0, 2);
  return `${visible}${'*'.repeat(Math.max(2, user.length - 2))}@${domain}`;
}

router.post('/request-otp', async (req, res) => {
  try {
    if (!isSmtpConfigured()) {
      return res.status(503).json({
        message: 'SMTP is not configured yet. Add SMTP_USER, SMTP_PASS, and ADMIN_EMAIL in backend/.env.'
      });
    }

    const submittedEmail = String(req.body.email || '').trim().toLowerCase();
    const adminEmail = getAdminEmail().trim();
    if (!adminEmail) {
      return res.status(500).json({ message: 'ADMIN_EMAIL is missing in backend/.env.' });
    }
    if (!submittedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(submittedEmail)) {
      return res.status(400).json({ message: 'Please enter a valid admin email address.' });
    }
    if (submittedEmail !== adminEmail.toLowerCase()) {
      return res.status(403).json({ message: 'Unauthorized email address. Use your configured admin email.' });
    }

    const now = Date.now();
    if (now - otpState.lastSentAt < 25000) {
      const waitSec = Math.ceil((25000 - (now - otpState.lastSentAt)) / 1000);
      return res.status(429).json({ message: `Please wait ${waitSec}s before requesting another OTP.` });
    }

    const otp = String(crypto.randomInt(100000, 1000000));
    otpState.hash = hashOtp(otp);
    otpState.expiresAt = now + 5 * 60 * 1000;
    otpState.attempts = 0;
    otpState.lastSentAt = now;

    const transporter = createTransporter();
    await transporter.sendMail({
      from: `"Nithish Portfolio Admin" <${process.env.SMTP_USER}>`,
      to: adminEmail,
      subject: `Admin Console OTP: ${otp}`,
      text: `Your one-time passcode to unlock Nithish S Gowda's Portfolio Admin Console is: ${otp}\n\nThis code expires in 5 minutes.`,
      html: `
        <div style="font-family:Inter,Arial,sans-serif;max-width:480px;margin:0 auto;padding:24px;background:#0d2418;color:#eff7f2;border-radius:12px;border:1px solid rgba(196,235,210,0.25);">
          <p style="font-size:12px;letter-spacing:0.14em;text-transform:uppercase;color:#9ee0b8;margin:0 0 8px;">Portfolio Admin Console</p>
          <h2 style="margin:0 0 12px;font-size:20px;">Your One-Time Passcode</h2>
          <div style="font-family:monospace;font-size:32px;font-weight:700;letter-spacing:0.2em;padding:16px;text-align:center;background:rgba(255,255,255,0.08);border-radius:8px;color:#ffffff;margin:16px 0;">
            ${otp}
          </div>
          <p style="font-size:13px;color:rgba(218,236,224,0.82);margin:0;">This code expires in <strong>5 minutes</strong>. If you did not request this login, you can ignore this email.</p>
        </div>
      `
    });

    res.json({
      message: `6-digit OTP sent to ${maskEmail(adminEmail)}`,
      maskedEmail: maskEmail(adminEmail)
    });
  } catch (error) {
    console.error('OTP email error:', error);
    res.status(500).json({ message: `Failed to send OTP email: ${error.message}` });
  }
});

router.post('/verify-otp', async (req, res) => {
  try {
    const submittedEmail = String(req.body.email || '').trim().toLowerCase();
    const adminEmail = getAdminEmail().trim();
    if (submittedEmail && adminEmail && submittedEmail !== adminEmail.toLowerCase()) {
      return res.status(403).json({ message: 'Email does not match configured admin email.' });
    }

    const otp = String(req.body.otp || '').trim();
    if (!/^\d{6}$/.test(otp)) {
      return res.status(400).json({ message: 'Please enter a valid 6-digit OTP.' });
    }

    if (!otpState.hash || Date.now() > otpState.expiresAt) {
      otpState.hash = null;
      return res.status(401).json({ message: 'OTP expired or not requested. Please request a new OTP.' });
    }

    otpState.attempts += 1;
    if (otpState.attempts > 5) {
      otpState.hash = null;
      return res.status(429).json({ message: 'Too many invalid attempts. Please request a new OTP.' });
    }

    if (hashOtp(otp) !== otpState.hash) {
      return res.status(401).json({ message: 'Invalid OTP code. Please check your email and try again.' });
    }

    // Consume OTP on success
    otpState.hash = null;
    otpState.expiresAt = 0;

    const token = jwt.sign({ role: 'admin', email: adminEmail }, process.env.JWT_SECRET, { expiresIn: '2h' });
    res.json({ token, email: adminEmail });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/verify-session', authMiddleware, (req, res) => {
  res.json({ valid: true, user: req.user });
});

router.post('/register', async (req, res) => {
  try {
    const { username, password, email } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({ username, password: hashedPassword, email });
    await user.save();
    res.status(201).json({ message: 'User created successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const username = (req.body.username || '').trim();
    const password = (req.body.password || '').trim();

    if (!username || !password) {
      return res.status(400).json({ message: 'Username and password are required' });
    }

    const user = await User.findOne({ username: new RegExp(`^${username}$`, 'i') });
    
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '24h' });
    res.json({ token, username: user.username });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
