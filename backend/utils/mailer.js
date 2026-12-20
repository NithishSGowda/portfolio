import nodemailer from 'nodemailer';

export function isSmtpConfigured() {
  return Boolean(
    process.env.BREVO_API_KEY ||
    process.env.RESEND_API_KEY ||
    (process.env.SMTP_USER && process.env.SMTP_PASS)
  );
}

export function getAdminEmail() {
  return process.env.ADMIN_EMAIL || process.env.SMTP_USER || '';
}

function buildSmtpTransport(portOverride) {
  const host = process.env.SMTP_HOST || 'smtp.gmail.com';
  const port = Number(portOverride || process.env.SMTP_PORT || 465);
  const secure = port === 465;

  return nodemailer.createTransport({
    host,
    port,
    secure,
    family: 4, // Force IPv4 to avoid IPv6 connection timeouts on cloud hosts
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });
}

async function sendViaBrevo(mailOptions) {
  const senderEmail = process.env.SMTP_USER || process.env.ADMIN_EMAIL || 'noreply@nithish.dev';
  const toList = (Array.isArray(mailOptions.to) ? mailOptions.to : [mailOptions.to])
    .filter(Boolean)
    .map((email) => ({ email: String(email).trim() }));

  const payload = {
    sender: { name: 'Nithish S Gowda Portfolio', email: senderEmail },
    to: toList,
    subject: mailOptions.subject,
    htmlContent: mailOptions.html || `<pre>${mailOptions.text || ''}</pre>`,
    textContent: mailOptions.text || ''
  };
  if (mailOptions.replyTo) {
    payload.replyTo = { email: String(mailOptions.replyTo).trim() };
  }

  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'api-key': process.env.BREVO_API_KEY,
      'Content-Type': 'application/json',
      Accept: 'application/json'
    },
    body: JSON.stringify(payload)
  });

  if (!res.ok) {
    const errBody = await res.text().catch(() => '');
    throw new Error(`Brevo API error (${res.status}): ${errBody || res.statusText}`);
  }
  return res.json();
}

async function sendViaResend(mailOptions) {
  const fromEmail = process.env.RESEND_FROM || 'Portfolio <onboarding@resend.dev>';
  const payload = {
    from: fromEmail,
    to: Array.isArray(mailOptions.to) ? mailOptions.to : [mailOptions.to],
    subject: mailOptions.subject,
    html: mailOptions.html || undefined,
    text: mailOptions.text || undefined
  };
  if (mailOptions.replyTo) {
    payload.reply_to = mailOptions.replyTo;
  }

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });

  if (!res.ok) {
    const errBody = await res.text().catch(() => '');
    throw new Error(`Resend API error (${res.status}): ${errBody || res.statusText}`);
  }
  return res.json();
}

export function createTransporter() {
  return {
    async sendMail(mailOptions) {
      if (process.env.BREVO_API_KEY) {
        return sendViaBrevo(mailOptions);
      }
      if (process.env.RESEND_API_KEY) {
        return sendViaResend(mailOptions);
      }

      const primaryPort = Number(process.env.SMTP_PORT || 465);
      try {
        return await buildSmtpTransport(primaryPort).sendMail(mailOptions);
      } catch (err) {
        const isTimeout = /timeout|ETIMEDOUT|ECONNREFUSED|ENETUNREACH/i.test(err.message || '');
        if (isTimeout && primaryPort === 465) {
          return await buildSmtpTransport(587).sendMail(mailOptions);
        }
        throw err;
      }
    }
  };
}
