import express from 'express';
import Inquiry from '../models/Inquiry.js';
import { authMiddleware } from '../middleware/auth.js';
import { createTransporter, getAdminEmail, isSmtpConfigured } from '../utils/mailer.js';

const router = express.Router();

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Public: Submit contact inquiry -> save to MongoDB + notify admin + auto-reply to sender
router.post('/', async (req, res) => {
  try {
    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').trim();
    const subject = String(req.body.subject || '').trim();
    const message = String(req.body.message || '').trim();

    if (name.length < 2) {
      return res.status(400).json({ message: 'Please enter your name (at least 2 characters).' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ message: 'Please enter a valid email address.' });
    }
    if (!subject) {
      return res.status(400).json({ message: 'Please enter a subject.' });
    }
    if (message.length < 10) {
      return res.status(400).json({ message: 'Please write a message of at least 10 characters.' });
    }

    const inquiry = new Inquiry({ name, email, subject, message });
    await inquiry.save();

    let adminNotified = false;
    let autoReplySent = false;

    if (isSmtpConfigured()) {
      const transporter = createTransporter();
      const adminEmail = getAdminEmail();

      // 1. Notify Nithish
      if (adminEmail) {
        await transporter.sendMail({
          from: `"Portfolio Contact" <${process.env.SMTP_USER}>`,
          to: adminEmail,
          replyTo: email,
          subject: `[Portfolio Inquiry] ${subject}`,
          text: `New inquiry from ${name} (${email}):\n\n${message}`,
          html: `
            <div style="font-family:Inter,Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;background:#0d2418;color:#eff7f2;border-radius:12px;border:1px solid rgba(196,235,210,0.25);">
              <p style="font-size:12px;letter-spacing:0.14em;text-transform:uppercase;color:#9ee0b8;margin:0 0 8px;">New Portfolio Inquiry</p>
              <h2 style="margin:0 0 14px;font-size:20px;">${escapeHtml(subject)}</h2>
              <p style="margin:0 0 6px;font-size:14px;"><strong>From:</strong> ${escapeHtml(name)} (${escapeHtml(email)})</p>
              <div style="margin-top:14px;padding:14px;background:rgba(255,255,255,0.06);border-radius:8px;white-space:pre-wrap;font-size:14px;line-height:1.6;">${escapeHtml(message)}</div>
            </div>
          `
        });
        adminNotified = true;
      }

      // 2. Automatic confirmation & thank-you email back to the user
      await transporter.sendMail({
        from: `"Nithish S Gowda" <${process.env.SMTP_USER}>`,
        to: email,
        subject: `Thank you for reaching out — Nithish S Gowda`,
        text: `Hi ${name},\n\nThank you for contacting me regarding "${subject}".\n\nThis is an automatic confirmation that I have received your message. I will review it and contact you soon.\n\nBest regards,\nNithish S Gowda\nB.E. CSE (IoT, Cybersecurity & Blockchain Technology)\nMIT Mysore`,
        html: `
          <div style="font-family:Inter,Arial,sans-serif;max-width:540px;margin:0 auto;padding:26px;background:#0d2418;color:#eff7f2;border-radius:12px;border:1px solid rgba(196,235,210,0.25);">
            <p style="font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#9ee0b8;margin:0 0 8px;">Message Received</p>
            <h2 style="margin:0 0 14px;font-size:22px;">Thank you, ${escapeHtml(name)}!</h2>
            <p style="font-size:14px;line-height:1.65;color:rgba(218,236,224,0.88);margin:0 0 14px;">
              Thank you for reaching out through my portfolio regarding <strong>"${escapeHtml(subject)}"</strong>.
            </p>
            <p style="font-size:14px;line-height:1.65;color:rgba(218,236,224,0.88);margin:0 0 18px;">
              Your message has been received and you will be contacted soon.
            </p>
            <div style="padding-top:14px;border-top:1px solid rgba(196,235,210,0.2);font-size:13px;color:rgba(176,206,188,0.85);">
              <strong>Nithish S Gowda</strong><br/>
              B.E. CSE (IoT, Cybersecurity &amp; Blockchain) &middot; MIT Mysore
            </div>
          </div>
        `
      });
      autoReplySent = true;
      inquiry.autoReplySent = true;
      await inquiry.save();
    }

    res.status(201).json({
      message: autoReplySent
        ? 'Message sent! A confirmation email has been sent to your inbox.'
        : 'Message saved! (Configure SMTP in backend/.env to enable automatic email confirmation.)',
      adminNotified,
      autoReplySent,
      inquiry
    });
  } catch (error) {
    console.error('Contact submission error:', error);
    res.status(500).json({ message: `Failed to send message: ${error.message}` });
  }
});

// Admin: List inquiries from MongoDB
router.get('/', authMiddleware, async (_req, res) => {
  try {
    const items = await Inquiry.find().sort({ createdAt: -1 });
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Admin: Delete inquiry from MongoDB
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    await Inquiry.findByIdAndDelete(req.params.id);
    res.json({ message: 'Inquiry deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
