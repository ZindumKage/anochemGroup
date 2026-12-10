import nodemailer from "nodemailer";
import { env } from "../../config/env";

// One transporter for the whole app (it was created again for every message before).
const transporter = nodemailer.createTransport({
  host: env.EMAIL_HOST,
  port: env.EMAIL_PORT,
  secure: false,
  auth: { user: env.EMAIL_USER, pass: env.EMAIL_PASS },
});

// Everything a visitor typed goes into HTML, so every value is escaped. Subject names lose their line breaks.
const esc = (s: unknown) =>
  String(s || "N/A").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );
const oneLine = (s: unknown) =>
  String(s ?? "")
    .replace(/[\r\n]+/g, " ")
    .slice(0, 80);

type Message = {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber?: string | null;
  productInterest: string;
  product?: string;
  message: string;
};
export async function sendContactNotification(m: Message) {
  const row = (label: string, value: unknown) =>
    `<tr><td style="padding:8px 12px;background:#f0f0f0;font-weight:bold;vertical-align:top">${label}</td>` +
    `<td style="padding:8px 12px;white-space:pre-wrap">${esc(value)}</td></tr>`;

  const html =
    `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto"><h2>New contact form message</h2>` +
    `<table style="width:100%;border-collapse:collapse">` +
    row("Name", `${m.firstName} ${m.lastName}`) +
    row("Email", m.email) +
    row("Phone", m.phoneNumber) +
    row("Topic", m.productInterest) +
    row("Product", m.product) +
    row("Message", m.message) +
    `</table></div>`;

  await transporter.sendMail({
    from: `"Website Contact Form" <${env.EMAIL_USER}>`,
    to: env.ADMIN_EMAIL ?? env.EMAIL_USER,
    replyTo: m.email,
    subject: `New message from ${oneLine(m.firstName)} ${oneLine(m.lastName)}`,
    html,
  });
}
