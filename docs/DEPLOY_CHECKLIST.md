# ShareBite Deployment Checklist

Follow these steps in order. Do not deploy secrets to GitHub.

## 1. Prepare MongoDB Atlas

- [ ] Create a strong database password in MongoDB Atlas and update `MONGO_URI` (in the host environment, not in code).
- [ ] Keep Atlas Network Access open to `0.0.0.0/0` only if needed because the host IP can change. Use a strong password and least-privilege DB user.
- [ ] Confirm the database name/cluster in the URI is the one you want for production.

## 2. Set production secrets

- [ ] Set a new random `JWT_SECRET` (32+ characters) in the host environment.
- [ ] Set a strong `ADMIN_PASSWORD` in the host environment.
- [ ] Set `ADMIN_EMAIL` for the admin seed script.
- [ ] Set `CLIENT_ORIGIN` to the final frontend URL (no trailing slash). If you need more than one origin, separate with commas.
- [ ] Do not commit `.env` files.

## 3. Deploy backend (example: Render)

- [ ] Create a new Web Service from the GitHub repo.
- [ ] Root directory: `backend`
- [ ] Build command: `npm install`
- [ ] Start command: `npm start`
- [ ] Add required environment variables: `MONGO_URI`, `JWT_SECRET`, `CLIENT_ORIGIN`, `PORT` (optional; host usually sets it), `ADMIN_EMAIL`, `ADMIN_PASSWORD`.
- [ ] Add optional email variables (for forgot-password and notification emails): `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`.
- [ ] Add optional Cloudinary variables (for donation photo uploads): `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`.
- [ ] Deploy and check logs for "MongoDB connected" and "Server running".
- [ ] Test the backend health URL: `https://<your-backend>/api/health` should return `{ "status": "ok" }`.

## 4. Deploy frontend (example: Vercel)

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

## 6. Seed admin (one time)

- [ ] Run `npm run seed:admin` once against the production database (from a safe environment with production env vars set).
- [ ] Log in as admin and confirm the admin dashboard loads.

## 7. Clean demo data

- [ ] Delete demo users and demo donations from the production database (only the demo/test records you do not want).
- [ ] Keep the real admin account.

## 8. Final live checks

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

## Notes

- Free hosts may sleep when idle. The first request after sleep can take about a minute.
- If the frontend shows CORS errors, double-check `CLIENT_ORIGIN` matches the real frontend URL exactly.
- If API calls fail, confirm `VITE_API_URL` points to the deployed backend `/api`.
- If SMTP is not configured, password reset emails are not sent (the API still returns the generic response) and non-production server logs print the reset link text.
- If Cloudinary is not configured, donation photo upload is hidden/disabled and preset images still work.
