import Notification from '../models/Notification.js'
import User from '../models/User.js'
import { sendMail } from './mailer.js'

export async function notify({ user, role, type, message, link, email = false, actor = null }) {
  try {
    if (!user || !role || !message) return
    if (actor && String(actor) === String(user)) return

    await Notification.create({
      user,
      role,
      type,
      message,
      link: link || '',
      read: false,
    })

    if (email && process.env.SMTP_HOST) {
      const target = await User.findById(user).select('email')
      if (target?.email) {
        await sendMail({
          to: target.email,
          subject: 'ShareBite notification',
          text: message,
          html: `<p>${message}</p>`,
        })
      }
    }
  } catch (error) {
    console.error('Notify error:', error.message)
  }
}
