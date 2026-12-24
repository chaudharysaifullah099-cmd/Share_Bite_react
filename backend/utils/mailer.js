import nodemailer from 'nodemailer'

export async function sendMail({ to, subject, text, html }) {
  const host = process.env.SMTP_HOST
  if (!host) {
    console.log(`Email not configured. Subject: ${subject}`)
    if (process.env.NODE_ENV !== 'production' && text) {
      console.log(text)
    }
    return { ok: false, skipped: true }
  }

  try {
    const port = Number(process.env.SMTP_PORT) || 587
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: process.env.SMTP_USER
        ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
        : undefined,
    })

    await transporter.sendMail({
      from: process.env.MAIL_FROM || process.env.SMTP_USER,
      to,
      subject,
      text,
      html,
    })
    return { ok: true, skipped: false }
  } catch (error) {
    console.error('Email send failed:', error.message)
    return { ok: false, skipped: false, error: error.message }
  }
}
