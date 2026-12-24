# ShareBite Deployment Checklist

Follow these steps in order. Do not deploy secrets to GitHub.

## 1. Prepare MongoDB Atlas

- [ ] Create a strong database password in MongoDB Atlas and update `MONGO_URI` (in the host environment, not in code).
- [ ] Keep Atlas Network Access open to `0.0.0.0/0` only if needed because the host IP can change. Use a strong password and least-privilege DB user.
- [ ] Confirm the database name/cluster in the URI is the one you want for production.

## 2. Set production secrets / env vars

- [ ] Set `NODE_ENV=production` on the host.
- [ ] Set a new random `JWT_SECRET` (32+ characters) in the host environment.
- [ ] Set a strong `ADMIN_PASSWORD` in the host environment.
- [ ] Set `ADMIN_EMAIL` for the admin seed script.
- [ ] Set `CLIENT_ORIGIN` to the final frontend URL (no trailing slash). If you need more than one origin, separate with commas.
- [ ] Never set `E2E_SKIP_RATE_LIMIT` on the live host. (It is for local end-to-end testing only and the server refuses to start if it is enabled in production.)
- [ ] Do not commit `.env` files.

## 3. Deploy backend (Render)

- [ ] Use the repo-root `render.yaml` blueprint, or create a Web Service manually.
- [ ] Root directory: `backend`
- [ ] Build command: `npm install`
- [ ] Start command: `npm start`
- [ ] Health check path: `/api/health`
- [ ] Add required environment variables: `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, `CLIENT_ORIGIN`, `PORT` (optional; host usually sets it), `ADMIN_EMAIL`, `ADMIN_PASSWORD`.
- [ ] Add optional email variables (for forgot-password and notification emails): `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`.
- [ ] Add optional Cloudinary variables (for donation photo uploads): `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`.
- [ ] Deploy and check logs for "MongoDB connected" and "Server running".
- [ ] Test the backend health URL: `https://<your-backend>/api/health` should return `{ "status": "ok" }`.

## 4. Deploy frontend (Vercel)

- [ ] Import the same GitHub repo into Vercel.
- [ ] Root directory: `frontend`
- [ ] Build command: `npm run build`
- [ ] Output directory: `dist`
- [ ] Add environment variable: `VITE_API_URL=https://<your-backend>/api`
- [ ] Deploy and open the frontend URL.

## 5. Connect frontend and backend

- [ ] Set backend `CLIENT_ORIGIN` to the final frontend URL (exact origin, no trailing slash).
- [ ] Redeploy the backend after changing `CLIENT_ORIGIN`.
- [ ] Confirm login/register works from the deployed frontend.

## 6. Safe run order (scripts)

Run these from `backend/` with production env vars set in a safe environment (not in git):

1. `npm run check:env` - confirm required vars are set (prints only set/missing/too short, never values).
2. `npm run seed:admin` - create/update the admin account (one time / safe to re-run).
3. `npm run cleanup:demo` - **dry run first** (lists what would be removed).
4. `npm run cleanup:demo -- --confirm` - only after reviewing the dry-run counts.
5. `npm run test:mail you@example.com` - optional SMTP check (only when SMTP is configured).
6. `npm run e2e` - **local only**. Never run on the live host. It needs the backend running locally with rate limiting skipped for the test:

```powershell
$env:E2E_SKIP_RATE_LIMIT='true'; npm run dev
```

Then in another terminal:

```powershell
cd backend
npm run e2e
```

Do not set `E2E_SKIP_RATE_LIMIT` on the live host.

## 7. Final live checks

- [ ] Test login (donor/receiver/volunteer/admin).
- [ ] Test creating a donation.
- [ ] Test requesting, approving, accepting, collecting, delivering.
- [ ] Test forgot password/reset password (if SMTP is configured).
- [ ] Test profile edit and password change.
- [ ] Test donation photo upload (if Cloudinary is configured) and preset image fallback.
- [ ] Test notifications bell and notifications page.
- [ ] Test map view and "Use my location" distance sorting.
- [ ] Test admin verification and user management screens.
- [ ] Test a wrong URL on the frontend (SPA rewrite should show the app 404 page).
- [ ] Test `/api/health` on the backend.

## Rollback note

- Keep the previous working deploy available on the host (Render/Vercel deploy history).
- If a deploy breaks, rollback to the last healthy deploy first, then fix forward in a new commit.
- Do not run destructive cleanup scripts during an incident. If DB changes were made, restore from the MongoDB backup/snapshot for the production database.

## Notes

- Free hosts may sleep when idle. The first request after sleep can take about a minute.
- If the frontend shows CORS errors, double-check `CLIENT_ORIGIN` matches the real frontend URL exactly.
- If API calls fail, confirm `VITE_API_URL` points to the deployed backend `/api`.
- If SMTP is not configured, password reset emails are not sent (the API still returns the generic response) and non-production server logs print the reset link text.
- If Cloudinary is not configured, donation photo upload is hidden/disabled and preset images still work.
