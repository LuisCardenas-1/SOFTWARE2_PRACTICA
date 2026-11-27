import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

let transport = null;

function getTransport() {
  if (transport) return transport;
  transport = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_SECURE,
    auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined
  });
  return transport;
}

export async function sendMail({ to, subject, text, html }) {
  try {
    await getTransport().sendMail({ from: env.SMTP_FROM, to, subject, text, html });
    return true;
  } catch (err) {
    console.warn('No se pudo enviar el correo:', err.message);
    return false;
  }
}
