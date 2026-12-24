import 'dotenv/config'
import { sendMail } from '../utils/mailer.js'

const to = process.argv[2]
if (!to) {
  console.error('Usage: node scripts/testMail.js someone@example.com')
  process.exit(1)
}

if (!process.env.SMTP_HOST) {
  console.log('SMTP is not configured (SMTP_HOST is missing). No email was sent.')
  process.exit(0)
}

const result = await sendMail({
  to,
  subject: 'ShareBite test email',
  text: 'This is a test email from ShareBite.',
  html: '<p>This is a test email from ShareBite.</p>',
})

if (result?.ok) {
  console.log('Sent')
} else {
  console.error(result?.error || 'Email was not sent')
  process.exit(1)
}
