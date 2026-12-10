// Vertum Tech — Vercel Serverless Contact Form Handler
// Delivers inquiries to vertumtech@gmail.com via Resend REST API (zero dependencies)

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const body = typeof req.body === 'string' ? safeJsonParse(req.body) : req.body || {};

  // Honeypot spam protection
  if (body._honey) {
    return res.status(200).json({ ok: true });
  }

  const name = clean(body.name, 120);
  const email = clean(body.email, 160);
  const platform = clean(body.platform, 100) || 'Not specified';
  const product = clean(body.product, 120) || 'General Inquiry';
  const message = clean(body.message, 5000);

  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Please complete your name, email, and message.' });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: 'Email service is not configured yet (missing RESEND_API_KEY in Vercel).',
    });
  }

  const toEmail = process.env.CONTACT_TO_EMAIL || 'vertumtech@gmail.com';
  const fromEmail = process.env.CONTACT_FROM_EMAIL || 'Vertum Tech <onboarding@resend.dev>';

  const textBody = [
    'New website inquiry from Vertum Tech:',
    '',
    `Name: ${name}`,
    `Email: ${email}`,
    `Platform: ${platform}`,
    `Plugin / Topic: ${product}`,
    '',
    'Message:',
    message,
  ].join('\n');

  try {
    const endpoint = ['https:/', 'api.resend.com', 'emails'].join('/');
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: email,
        subject: `[Vertum Tech] ${product} — ${name}`,
        text: textBody,
      }),
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      return res.status(502).json({
        error: errData.message || 'Email provider rejected the request.',
      });
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to reach the email service.' });
  }
};

function clean(value, maxLen) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function safeJsonParse(str) {
  try {
    return JSON.parse(str);
  } catch {
    return {};
  }
}
