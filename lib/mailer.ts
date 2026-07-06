import nodemailer, { type Transporter } from "nodemailer"

// Sends transactional email (MFA codes). Uses SMTP when configured; otherwise
// falls back to logging the message so the flow is usable in local dev without
// an email provider. To send real email, set SMTP_HOST / SMTP_PORT / SMTP_USER /
// SMTP_PASS (and optionally MAIL_FROM) in the environment.

let cached: Transporter | null | undefined

function getTransport(): Transporter | null {
  if (cached !== undefined) return cached
  const host = process.env.SMTP_HOST
  if (!host) {
    cached = null
    return null
  }
  const port = Number(process.env.SMTP_PORT) || 587
  cached = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: process.env.SMTP_USER
      ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
      : undefined,
    // Fail fast — a slow/hanging SMTP server must not block the HTTP request.
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
  })
  return cached
}

export async function sendMail(opts: { to: string; subject: string; text: string }) {
  const from = process.env.MAIL_FROM ?? "Writeflow <no-reply@writeflow.local>"
  const transport = getTransport()
  if (!transport) {
    // Dev fallback — no SMTP configured. Log so the code is retrievable locally.
    console.log(
      `\n──── [mailer:dev] no SMTP configured, logging instead ────\nTo: ${opts.to}\nSubject: ${opts.subject}\n\n${opts.text}\n──────────────────────────────────────────────────────────\n`,
    )
    return
  }
  await transport.sendMail({ from, ...opts })
}
