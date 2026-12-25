import 'dotenv/config'
import crypto from 'crypto'
import mongoose from 'mongoose'
import User from '../models/User.js'
import Donation from '../models/Donation.js'
import DonationRequest from '../models/Request.js'
import Notification from '../models/Notification.js'

const baseUrl = (process.env.API_URL || 'http://localhost:5000/api').replace(/\/$/, '')
const password = 'Test1234abc'
const runId = `${Date.now()}${Math.floor(Math.random() * 10000)}`

let failures = 0
const createdUserIds = []
const createdDonationIds = []
const createdRequestIds = []

function logResult(ok, label, status, detail = '') {
  const suffix = detail ? ` - ${detail}` : ''
  console.log(`${ok ? 'PASS' : 'FAIL'} [${status}] ${label}${suffix}`)
  if (!ok) failures += 1
}

async function request(path, { method = 'GET', token, body } = {}) {
  const headers = {}
  if (token) headers.Authorization = `Bearer ${token}`
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })
  let data = null
  try { data = await res.json() } catch { data = null }
  return { status: res.status, data }
}

async function safe(label, fn) {
  try {
    await fn()
  } catch (error) {
    failures += 1
    console.log(`FAIL [ERR] ${label} - ${error.message}`)
  }
}

function emailFor(name) {
  return `e2e${name}${runId}@example.com`
}

function rememberUser(user) {
  if (user?.id && !createdUserIds.includes(String(user.id))) createdUserIds.push(String(user.id))
  if (user?._id && !createdUserIds.includes(String(user._id))) createdUserIds.push(String(user._id))
}

async function main() {
  let donorToken
  let receiverToken
  let volunteerToken
  let account2ReceiverToken
  let account2VolunteerToken
  let donorTokenOld
  let donorTokenAfterChange
  let donationId
  let requestId
  let resetToken

  const account1Email = emailFor('a')
  const account2Email = emailFor('b')

  await safe('health check', async () => {
    const res = await request('/health')
    logResult(res.status === 200 && res.data?.status === 'ok', 'GET /health', res.status)
  })

  await safe('unknown route returns JSON 404', async () => {
    const res = await request('/does-not-exist')
    logResult(res.status === 404 && typeof res.data?.message === 'string', 'GET unknown route returns JSON 404', res.status)
  })

  await safe('register account1 without role', async () => {
    const res = await request('/auth/register', {
      method: 'POST',
      body: { name: 'E2E User A', email: account1Email, password },
    })
    if (res.data?.user?.id) rememberUser(res.data.user)
    logResult(res.status === 201, 'Register account1 without role', res.status)
  })

  await safe('duplicate register rejected', async () => {
    const res = await request('/auth/register', {
      method: 'POST',
      body: { name: 'E2E User A', email: account1Email, password },
    })
    logResult(res.status === 409, 'Duplicate register rejected', res.status)
  })

  await safe('weak password rejected', async () => {
    const res = await request('/auth/register', {
      method: 'POST',
      body: { name: 'Weak User', email: emailFor('weak'), password: 'weakpass' },
    })
    if (res.data?.user?.id) rememberUser(res.data.user)
    logResult(res.status === 400, 'Weak password rejected', res.status)
  })

  await safe('login without role rejected', async () => {
    const res = await request('/auth/login', {
      method: 'POST',
      body: { email: account1Email, password },
    })
    logResult(res.status === 400, 'Login without role rejected', res.status)
  })

  await safe('account1 login as donor/receiver/volunteer', async () => {
    const d = await request('/auth/login', { method: 'POST', body: { email: account1Email, password, role: 'donor' } })
    donorToken = d.data?.token
    rememberUser(d.data?.user)
    logResult(d.status === 200 && d.data?.user?.role === 'donor' && d.data?.user?.status === 'pending', 'Account1 login as donor (pending)', d.status)

    const r = await request('/auth/login', { method: 'POST', body: { email: account1Email, password, role: 'receiver' } })
    receiverToken = r.data?.token
    rememberUser(r.data?.user)
    logResult(r.status === 200 && r.data?.user?.role === 'receiver', 'Account1 login as receiver (role accumulates)', r.status)

    const v = await request('/auth/login', { method: 'POST', body: { email: account1Email, password, role: 'volunteer' } })
    volunteerToken = v.data?.token
    rememberUser(v.data?.user)
    logResult(v.status === 200 && v.data?.user?.role === 'volunteer', 'Account1 login as volunteer (role accumulates)', v.status)
  })

  await safe('register/login account2 as receiver and volunteer', async () => {
    const reg = await request('/auth/register', {
      method: 'POST',
      body: { name: 'E2E User B', email: account2Email, password },
    })
    if (reg.data?.user?.id) rememberUser(reg.data.user)
    logResult(reg.status === 201, 'Register account2', reg.status)

    const r = await request('/auth/login', { method: 'POST', body: { email: account2Email, password, role: 'receiver' } })
    account2ReceiverToken = r.data?.token
    rememberUser(r.data?.user)
    logResult(r.status === 200 && r.data?.user?.role === 'receiver', 'Account2 login as receiver', r.status)

    const v = await request('/auth/login', { method: 'POST', body: { email: account2Email, password, role: 'volunteer' } })
    account2VolunteerToken = v.data?.token
    rememberUser(v.data?.user)
    logResult(v.status === 200 && v.data?.user?.role === 'volunteer', 'Account2 login as volunteer', v.status)
  })

  await safe('donor creates donation and validation checks', async () => {
    const good = await request('/donations', {
      method: 'POST',
      token: donorToken,
      body: {
        title: `E2E Donation ${runId}`,
        category: 'Bakery',
        quantity: '5 boxes',
        pickup: 'Today 6 PM',
        place: 'Clifton',
        km: 1,
        img: '/images/card1.jpg',
        description: 'E2E test donation',
      },
    })
    donationId = good.data?._id
    if (donationId) createdDonationIds.push(String(donationId))
    logResult(good.status === 201 && !!donationId, 'Donor creates donation', good.status)

    const badCategory = await request('/donations', {
      method: 'POST', token: donorToken,
      body: { title: 'Bad', category: 'Wrong', quantity: '1', pickup: 'Now', place: 'Place', img: '/images/card1.jpg' },
    })
    logResult(badCategory.status === 400, 'Invalid category rejected', badCategory.status)

    const badImg = await request('/donations', {
      method: 'POST', token: donorToken,
      body: { title: 'Bad', category: 'Bakery', quantity: '1', pickup: 'Now', place: 'Place', img: 'https://evil.example.com/img.jpg' },
    })
    logResult(badImg.status === 400, 'Invalid img URL rejected', badImg.status)

    const badLatLng = await request('/donations', {
      method: 'POST', token: donorToken,
      body: { title: 'Bad', category: 'Bakery', quantity: '1', pickup: 'Now', place: 'Place', img: '/images/card1.jpg', lat: 24.8 },
    })
    logResult(badLatLng.status === 400, 'lat without lng rejected', badLatLng.status)
  })

  await safe('donation visible in list and mine', async () => {
    const list = await request('/donations')
    const found = Array.isArray(list.data) && list.data.some((d) => d._id === donationId)
    logResult(list.status === 200 && found, 'Donation appears in GET /donations', list.status)

    const mine = await request('/donations/mine', { token: donorToken })
    const mineFound = Array.isArray(mine.data) && mine.data.some((d) => d._id === donationId)
    logResult(mine.status === 200 && mineFound, 'Donation appears in /donations/mine', mine.status)
  })

  await safe('request flow (own, create, duplicate, incoming)', async () => {
    const own = await request('/requests', { method: 'POST', token: receiverToken, body: { donation: donationId, note: 'self' } })
    logResult(own.status === 400, 'Receiver cannot request own donation', own.status)

    const create = await request('/requests', { method: 'POST', token: account2ReceiverToken, body: { donation: donationId, note: 'Please' } })
    requestId = create.data?._id
    if (requestId) createdRequestIds.push(String(requestId))
    logResult(create.status === 201 && !!requestId, 'Receiver requests donation', create.status)

    const dup = await request('/requests', { method: 'POST', token: account2ReceiverToken, body: { donation: donationId, note: 'Again' } })
    logResult(dup.status === 409, 'Duplicate request rejected', dup.status)

    const incoming = await request('/requests/incoming', { token: donorToken })
    const found = Array.isArray(incoming.data) && incoming.data.some((r) => r._id === requestId)
    logResult(incoming.status === 200 && found, 'Donor sees request in incoming', incoming.status)
  })

  await safe('notifications after request', async () => {
    const notifs = await request('/notifications', { token: donorToken })
    const found = Array.isArray(notifs.data?.notifications) && notifs.data.notifications.some((n) => n.type === 'request_created')
    logResult(notifs.status === 200 && found && notifs.data?.unreadCount >= 1, 'Donor got notification and unread count >= 1', notifs.status)
  })

  await safe('approve request and receiver notification', async () => {
    const approve = await request(`/requests/${requestId}`, { method: 'PATCH', token: donorToken, body: { status: 'Approved' } })
    logResult(approve.status === 200 && approve.data?.status === 'Approved', 'Donor approves request', approve.status)

    const notifs = await request('/notifications', { token: account2ReceiverToken })
    const found = Array.isArray(notifs.data?.notifications) && notifs.data.notifications.some((n) => n.type === 'request_approved')
    logResult(notifs.status === 200 && found, 'Receiver got approval notification', notifs.status)
  })

  await safe('volunteer accept / second volunteer conflict / collect / deliver', async () => {
    const assignments = await request('/requests/assignments', { token: volunteerToken })
    const found = Array.isArray(assignments.data) && assignments.data.some((r) => r._id === requestId)
    logResult(assignments.status === 200 && found, 'Volunteer sees assignment', assignments.status)

    const accept = await request(`/requests/${requestId}/accept`, { method: 'PATCH', token: volunteerToken })
    logResult(accept.status === 200, 'Volunteer accepts request', accept.status)

    const accept2 = await request(`/requests/${requestId}/accept`, { method: 'PATCH', token: account2VolunteerToken })
    logResult(accept2.status === 409, 'Second volunteer cannot accept (409)', accept2.status)

    const collect = await request(`/requests/${requestId}/collect`, { method: 'PATCH', token: volunteerToken })
    logResult(collect.status === 200 && collect.data?.status === 'Collected', 'Volunteer collects request', collect.status)

    const list = await request('/donations')
    const stillPublic = Array.isArray(list.data) && list.data.some((d) => d._id === donationId)
    logResult(list.status === 200 && !stillPublic, 'Collected donation is gone from public list', list.status)

    const deliver = await request(`/requests/${requestId}/deliver`, { method: 'PATCH', token: volunteerToken })
    logResult(deliver.status === 200 && deliver.data?.status === 'Delivered', 'Volunteer delivers request', deliver.status)

    const mine = await request('/requests/mine', { token: account2ReceiverToken })
    const delivered = Array.isArray(mine.data) && mine.data.some((r) => r._id === requestId && r.status === 'Delivered')
    logResult(mine.status === 200 && delivered, 'Receiver sees Delivered request', mine.status)
  })

  await safe('mark notifications read', async () => {
    const readAll = await request('/notifications/read-all', { method: 'PATCH', token: account2ReceiverToken })
    const after = await request('/notifications', { token: account2ReceiverToken })
    logResult(readAll.status === 200 && after.status === 200 && after.data?.unreadCount === 0, 'Notifications marked read', readAll.status)
  })

  await safe('profile update persists', async () => {
    const update = await request('/auth/profile', {
      method: 'PUT',
      token: donorToken,
      body: { name: 'E2E User A Updated', phone: '+92 300 1234567', area: 'Clifton' },
    })
    const me = await request('/auth/me', { token: donorToken })
    const ok = update.status === 200 && me.status === 200 && me.data?.user?.name === 'E2E User A Updated' && me.data?.user?.area === 'Clifton'
    logResult(ok, 'Profile update persists via /auth/me', update.status)
  })

  await safe('change password invalidates old token and keeps new one', async () => {
    donorTokenOld = donorToken
    const changed = await request('/auth/password', {
      method: 'PUT',
      token: donorToken,
      body: { currentPassword: password, newPassword: 'NewPass1234' },
    })
    donorTokenAfterChange = changed.data?.token
    logResult(changed.status === 200 && !!donorTokenAfterChange, 'Change password returns new token', changed.status)

    const oldTokenCheck = await request('/auth/me', { token: donorTokenOld })
    logResult(oldTokenCheck.status === 401, 'Old token rejected after password change', oldTokenCheck.status)

    const newTokenCheck = await request('/auth/me', { token: donorTokenAfterChange })
    logResult(newTokenCheck.status === 200, 'New returned token works', newTokenCheck.status)

    donorToken = donorTokenAfterChange

    const oldLogin = await request('/auth/login', { method: 'POST', body: { email: account1Email, password, role: 'donor' } })
    logResult(oldLogin.status === 401, 'Old password login fails', oldLogin.status)

    const newLogin = await request('/auth/login', { method: 'POST', body: { email: account1Email, password: 'NewPass1234', role: 'donor' } })
    if (newLogin.data?.token) donorToken = newLogin.data.token
    logResult(newLogin.status === 200, 'New password login works', newLogin.status)
  })

  await safe('forgot/reset password flow', async () => {
    const existing = await request('/auth/forgot-password', { method: 'POST', body: { email: account1Email } })
    const missing = await request('/auth/forgot-password', { method: 'POST', body: { email: `missing${runId}@example.com` } })
    const same = existing.status === 200 && missing.status === 200 && existing.data?.message === missing.data?.message
    logResult(same, 'Forgot-password returns same generic 200 for existing/non-existing', existing.status)

    // Plant a known reset token directly in DB (uses the script's existing mongoose connection).
    resetToken = crypto.randomBytes(32).toString('hex')
    const tokenHash = crypto.createHash('sha256').update(resetToken).digest('hex')
    await User.updateOne(
      { email: account1Email.toLowerCase() },
      { $set: { resetPasswordToken: tokenHash, resetPasswordExpires: new Date(Date.now() + 60 * 60 * 1000) } }
    )

    const reset = await request('/auth/reset-password', { method: 'POST', body: { token: resetToken, password: 'ResetPass1234' } })
    logResult(reset.status === 200, 'Reset-password with planted valid token returns 200', reset.status)

    const oldAfterReset = await request('/auth/login', { method: 'POST', body: { email: account1Email, password: 'NewPass1234', role: 'donor' } })
    logResult(oldAfterReset.status === 401, 'Old password no longer works after reset', oldAfterReset.status)

    const newAfterReset = await request('/auth/login', { method: 'POST', body: { email: account1Email, password: 'ResetPass1234', role: 'donor' } })
    if (newAfterReset.data?.token) donorToken = newAfterReset.data.token
    logResult(newAfterReset.status === 200, 'New password works after reset', newAfterReset.status)

    const reuse = await request('/auth/reset-password', { method: 'POST', body: { token: resetToken, password: 'AnotherPass1234' } })
    logResult(reuse.status === 400, 'Same reset token cannot be used again (400)', reuse.status)

    // Plant an expired token (expiry in the past) and confirm it is rejected.
    const expiredToken = crypto.randomBytes(32).toString('hex')
    const expiredTokenHash = crypto.createHash('sha256').update(expiredToken).digest('hex')
    await User.updateOne(
      { email: account1Email.toLowerCase() },
      { $set: { resetPasswordToken: expiredTokenHash, resetPasswordExpires: new Date(Date.now() - 60 * 1000) } }
    )
    const expiredReset = await request('/auth/reset-password', { method: 'POST', body: { token: expiredToken, password: 'ExpiredPass1234' } })
    logResult(expiredReset.status === 400, 'Expired reset token returns 400', expiredReset.status)
  })

  await safe('admin block/unblock test (only if admin creds are set)', async () => {
    const adminEmail = process.env.ADMIN_EMAIL
    const adminPassword = process.env.ADMIN_PASSWORD
    if (!adminEmail || !adminPassword) {
      console.log('SKIP [---] Admin block test skipped (ADMIN_EMAIL/ADMIN_PASSWORD not set)')
      return
    }

    const adminLogin = await request('/auth/login', { method: 'POST', body: { email: adminEmail, password: adminPassword, role: 'admin' } })
    logResult(adminLogin.status === 200 && !!adminLogin.data?.token, 'Admin login', adminLogin.status)
    if (adminLogin.status !== 200) return

    const adminToken = adminLogin.data.token
    const receiverId = createdUserIds.find(Boolean)
    // Find account2 id by looking up via admin users list is not necessary; use created ids.
    // account2 is the second created user.
    const account2Id = createdUserIds[1]
    const account1Id = createdUserIds[0]
    const targetId = account2Id || receiverId

    const block = await request(`/admin/users/${targetId}`, { method: 'PATCH', token: adminToken, body: { role: 'receiver', status: 'blocked' } })
    logResult(block.status === 200, 'Admin blocks test receiver role', block.status)

    const blockedLogin = await request('/auth/login', { method: 'POST', body: { email: account2Email, password, role: 'receiver' } })
    logResult(blockedLogin.status === 403, 'Blocked receiver role cannot log in', blockedLogin.status)

    // Old token for account2 receiver should be rejected by protected endpoint.
    const oldBlockedTokenCheck = await request('/requests/mine', { token: account2ReceiverToken })
    logResult(oldBlockedTokenCheck.status === 401 || oldBlockedTokenCheck.status === 403, 'Blocked role old token rejected', oldBlockedTokenCheck.status)

    // Other roles of same account still work.
    const volunteerStillWorks = await request('/auth/login', { method: 'POST', body: { email: account2Email, password, role: 'volunteer' } })
    logResult(volunteerStillWorks.status === 200, 'Other role of same account still works', volunteerStillWorks.status)

    const unblock = await request(`/admin/users/${targetId}`, { method: 'PATCH', token: adminToken, body: { role: 'receiver', status: 'verified' } })
    logResult(unblock.status === 200, 'Admin unblocks test receiver role', unblock.status)

    // Keep account1Id referenced to avoid accidental lint-like confusion; no-op.
    if (!account1Id) {
      // no-op
    }
  })
}

async function cleanup() {
  if (createdUserIds.length === 0) {
    console.log('Cleanup skipped: no test users were created.')
    return
  }
  const userIds = createdUserIds.map((id) => new mongoose.Types.ObjectId(String(id)))
  const donations = await Donation.find({ donor: { $in: userIds } }).select('_id')
  const donationIds = donations.map((d) => d._id)
  const requestsByUsers = await DonationRequest.find({
    $or: [{ receiver: { $in: userIds } }, { volunteer: { $in: userIds } }, { donation: { $in: donationIds } }],
  }).select('_id')
  const requestIds = requestsByUsers.map((r) => r._id)

  const notifResult = await Notification.deleteMany({ user: { $in: userIds } })
  const reqResult = await DonationRequest.deleteMany({ _id: { $in: requestIds } })
  const donResult = await Donation.deleteMany({ _id: { $in: donationIds } })
  const userResult = await User.deleteMany({ _id: { $in: userIds } })

  console.log(`Cleanup removed: notifications=${notifResult.deletedCount || 0}, requests=${reqResult.deletedCount || 0}, donations=${donResult.deletedCount || 0}, users=${userResult.deletedCount || 0}`)
}

const mongoUri = process.env.MONGO_URI
if (!mongoUri) {
  console.error('FAIL [ERR] MONGO_URI is missing. Set MONGO_URI in backend/.env before running the E2E script.')
  process.exit(1)
}

try {
  await mongoose.connect(mongoUri)
  console.log('MongoDB connected for E2E.')
} catch (error) {
  console.error(`FAIL [ERR] MongoDB connection failed before tests - ${error.message}`)
  process.exit(1)
}

try {
  await main()
} catch (error) {
  failures += 1
  console.log(`FAIL [ERR] E2E crashed - ${error.message}`)
} finally {
  try {
    await cleanup()
  } catch (error) {
    failures += 1
    console.log(`FAIL [ERR] Cleanup failed - ${error.message}`)
  } finally {
    try {
      await mongoose.disconnect()
      console.log('MongoDB disconnected.')
    } catch (error) {
      failures += 1
      console.log(`FAIL [ERR] MongoDB disconnect failed - ${error.message}`)
    }
  }
}

if (failures > 0) {
  console.log(`E2E finished with ${failures} failure(s).`)
  process.exit(1)
}

console.log('E2E finished with 0 failures.')
