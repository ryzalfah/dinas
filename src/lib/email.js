import "server-only";
import nodemailer from "nodemailer";

function getTransporter() {
  const { SMTP_HOST, SMTP_USER, SMTP_PASSWORD } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASSWORD) {
    throw new Error(
      "SMTP belum dikonfigurasi. Isi SMTP_HOST, SMTP_USER, dan SMTP_PASSWORD untuk mengirim email pemulihan."
    );
  }

  const port = Number(process.env.SMTP_PORT || 587);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("SMTP_PORT harus berupa nomor port yang valid.");
  }

  return nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: process.env.SMTP_SECURE === "true",
    auth: { user: SMTP_USER, pass: SMTP_PASSWORD },
  });
}

export async function sendEmail({ to, subject, text, html }) {
  const from = process.env.SMTP_FROM;
  if (!from) {
    throw new Error("SMTP_FROM belum dikonfigurasi.");
  }

  await getTransporter().sendMail({ from, to, subject, text, html });
}
