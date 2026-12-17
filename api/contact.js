// Vercel serverless function: POST /api/contact
// Emails form submissions to the practice's inbox using Resend.
//
// Setup (see README.md for full steps):
//   1. Create a free account at https://resend.com
//   2. Verify a sending domain (or use their onboarding@resend.dev for testing)
//   3. In the Vercel project settings, add environment variables:
//        RESEND_API_KEY   - your Resend API key
//        CONTACT_TO       - growthandharmonylactation@gmail.com
//        CONTACT_FROM     - a verified sender, e.g. notifications@growthandharmonylactation.com

import { Resend } from 'resend';

export const config = { runtime: 'nodejs' };

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { firstName, lastName, email, phone, message } = req.body || {};

  if (!firstName || !lastName || !email || !message) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO || 'growthandharmonylactation@gmail.com';
  const from = process.env.CONTACT_FROM;

  if (!apiKey || !from) {
    console.error('Contact form config missing:', {
      RESEND_API_KEY: Boolean(apiKey),
      CONTACT_FROM: Boolean(from)
    });
    return res.status(500).json({ error: 'Email is not configured yet' });
  }

  const resend = new Resend(apiKey);

  try {
    // The Resend SDK does not throw on API errors; it returns { data, error }.
    const { data, error } = await resend.emails.send({
      from,
      to,
      reply_to: email,
      subject: `New website inquiry — ${firstName} ${lastName}`,
      html: `
        <p><strong>Name:</strong> ${escapeHtml(firstName)} ${escapeHtml(lastName)}</p>
        <p><strong>Email:</strong> ${escapeHtml(email)}</p>
        <p><strong>Phone:</strong> ${escapeHtml(phone || '—')}</p>
        <p><strong>Message:</strong></p>
        <p>${escapeHtml(message).replace(/\n/g, '<br>')}</p>
      `
    });

    if (error) {
      console.error('Resend rejected the message:', error.name, error.statusCode, error.message);
      return res.status(502).json({ error: 'Failed to send message' });
    }

    console.log('Contact message sent, Resend id:', data && data.id);
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('Resend send failed:', err);
    return res.status(502).json({ error: 'Failed to send message' });
  }
}
