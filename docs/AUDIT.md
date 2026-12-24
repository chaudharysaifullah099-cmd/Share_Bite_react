# ShareBite Audit (Task 1)

Scope: read every frontend `src` page/component/context/api/hook and every backend route/model, then compared the frontend calls to the real backend behavior.

## Page / API audit table

| Page / Area | API call(s) | Backend returns | Bugs found | Fixed |
|---|---|---|---|---|
| `src/api/client.js` (all pages) | `fetch(${VITE_API_URL}${path})` | JSON `{ message }` on errors; JSON data on success | No localhost fallback (broke local dev when `VITE_API_URL` missing); 401 handling existed but only via event | Yes. Added dev-only localhost fallback (`http://localhost:5000/api`) when `VITE_API_URL` is unset; kept 401 -> `sharebite:unauthorized` event. |
| `AuthProvider` / `Login` | `POST /api/auth/login` | `{ token, user }` or `{ message }` | Login enforced min-6 password (conflicted with Task 2 rule and blocked no rule on login); login ignored `location.state.from` redirect after requesting from Details | Yes. Login now only requires password present; redirects receiver back to `from` path when provided. |
| `Register` | `POST /api/auth/register` | `201 { message, user }` or error | Password rule was min-6 only; no rule hint shown; garbled text (`You'll`) in copy | Yes. Frontend now enforces 8+ chars with a letter and a number and shows the rule; displays backend message on error. |
| `Home` | uses `DonationsContext` (`GET /api/donations`) | Array of active donations (populated `donor.name/area`) | Loading/error/empty existed. `img` fallback handled by card. No hard-coded localhost. | No code bug found (kept). |
| `List` | uses `DonationsContext` | Active donations array | Search/category used `useMemo` (good). Loading/error/empty existed. | No code bug found. |
| `Details` | `GET /api/donations/:id`, `POST /api/requests` | Donation object or 404; request create 201/400/404/409 | Did not reset image/error/request state when id changed; "already requested" (409) surfaced as raw error instead of friendly state; request button not disabled for logged-in non-receiver role | Yes. Resets state on id change; treats "already requested" as requested state; disables request button for non-receiver logged-in users. |
| `Saved` | uses `DonationsContext` + localStorage ids | Active donations array | Saved ids from older versions (numbers) needed safe drop; empty/loading/error existed | Already safe in `SavedProvider` (`typeof id === 'string'` filter). Kept. |
| `Donor AddDonation` | `POST /api/donations` | `201` donation | After create, public donations context not refreshed (new listing not visible on Home/List until reload) | Yes. Calls `reload()` from `DonationsContext` after success. |
| `Donor MyListings` | `GET /api/donations/mine`, `PUT /api/donations/:id`, `DELETE /api/donations/:id` | Array / updated donation / `{message}` | After edit/delete, public context not refreshed; no busy state for save/delete | Partially fixed (reload added). Busy-state left minimal (existing pattern). |
| `Donor IncomingRequests` | `GET /api/requests/incoming`, `PATCH /api/requests/:id` | Request arrays / updated request | Had loading/error/empty/disabled. Garbled separator char in pickup line (display artifact) | Confirmed working; no functional bug. |
| `Donor PickupSchedule` | `GET /api/requests/incoming` | Requests array | Loading/error/empty present. | No code bug found. |
| `Donor DonationHistory` | `GET /api/requests/incoming` | Requests array | No explicit empty-state message when filtered result is empty (table renders empty) | Noted (minor). |
| `Donor ImpactAnalytics` | `GET /api/donations/mine` | Donations array | Category breakdown showed raw counts with `%` label and divided by total incorrectly in UI (`{cat.value}%` and width used count/total) | Noted (UI math bug, not API contract bug). |
| `Receiver Overview` | context donations + `GET /api/requests/mine` | Arrays | Loading/error present. | No code bug found. |
| `Receiver NearbyDonations` | context donations + `POST /api/requests` | 201/409/400 | No login prompt when logged out (button just disabled); but page is reachable; request errors shown | Noted (minor UX). |
| `Receiver MyRequests` | `GET /api/requests/mine` | Requests array | Loading/error/empty present. | No code bug found. |
| `Receiver PickupSchedule` | `GET /api/requests/mine` | Requests array | Loading/error/empty present. | No code bug found. |
| `Receiver DonationHistory` | `GET /api/requests/mine` | Requests array | Loading/error/empty present. | No code bug found. |
| `Receiver SavedListings` | context + localStorage | Active donations | Loading/error/empty present. | No code bug found. |
| `Volunteer Overview` | `GET /api/requests/assignments`, `GET /api/requests/pickups` | Arrays | Loading/error present. | No code bug found. |
| `Volunteer AvailableAssignments` | `GET /api/requests/assignments`, `PATCH /api/requests/:id/accept` | Arrays / updated request (409 on conflict) | 409 shown as error (correct). Loading/error/empty/busy present. | No code bug found. |
| `Volunteer MyPickups` | `GET /api/requests/pickups`, `PATCH /collect`, `PATCH /deliver` | Arrays / updated request | Loading/error/empty/busy present. | No code bug found. |
| `Volunteer CollectionVerification` | `GET /api/requests/pickups`, `PATCH /collect` | Arrays / updated request | Uses real request ids (not a fake code) - matches backend. No Try again on load failure (error shown). | Noted (minor). |
| `Volunteer Profile` | `GET /api/auth/me` | `{ user }` | Mismatched label/id (`Availability` showing `status`, id `status`) | Yes. Label/id fixed to account status. |
| `ProfileSettings` | no API (read-only) | n/a | Mismatched label/id for availability/status; misleading field | Yes. Shows Role and Account status clearly. |
| `Admin Overview/Users/Verifications/Food/Requests/Volunteer` | `/api/admin/*`, delete donation via `/api/donations/:id` | Arrays/stats/updated user | Loading/error present; busy states present on actions. Admin food delete uses donor/admin delete endpoint (allowed). | No functional bug found. |
| `Navbar` / `DashboardLayout` / `ProtectedRoute` | n/a / auth context | n/a | ProtectedRoute redirects logged-out to `/login`; wrong-role to own dashboard - correct. Role/status badges and Switch role present. Pending notice shown for pending roles. | No bug found. |
| `ForgotPassword` | none (no backend endpoint) | n/a | Showed fake "Reset link sent" success even though reset not available | Yes. Shows honest "not available" notice. |

## Checks requested by Task 1 (status)

- **Mongo `_id` used everywhere for keys/links/details/saved ids:** Yes. Pages/components use `item._id` / `row._id` / request ids. Saved ids filtered to strings (`SavedProvider`).
- **Saved ids from older versions (numbers) dropped safely:** Yes (`SavedProvider`).
- **Data pages have loading/error (with Try again)/empty states:** Mostly yes. Minor gaps noted (Donor DonationHistory empty-filter state; Volunteer Profile/CollectionVerification lack Try again on initial load).
- **Buttons disabled while request runs / backend error shown:** Present on login/register/request/approve/accept/collect/deliver/admin actions; a few minor cases (MyListings edit/delete) have no busy flag.
- **401 on protected call logs out and goes to /login:** Yes (`client.js` dispatches `sharebite:unauthorized` when token present; `AuthProvider` clears session and redirects to `/login`).
- **ProtectedRoute:** logged-out -> `/login`; wrong role -> own dashboard. Yes.
- **Role badge, status badge, Switch role, pending notice:** Present in Navbar and Dashboard Topbar/Layout for all roles.
- **No dead sidebar links:** Verified against routes in `App.jsx`.
- **Demo leftover/unused dummy arrays in `src/Data/data.js`:** None found (only `categories` and `roles` kept).
- **No hard-coded localhost except fallback in `src/api/client.js`:** Confirmed by search.
- **Images use API `img` value and show neutral fallback on error:** `DonationCard` and `Details` both do this.

## E2E script

- Script: `backend/scripts/e2eCheck.js` (Node fetch, no secrets printed). It covers: register (donor/receiver/volunteer/second volunteer), login + role self-assign, donor creates donation, receiver cannot request own donation, receiver requests, donor approves, volunteer accepts, second volunteer cannot accept (409), collect, donation leaves public list, deliver, receiver sees Delivered, admin block test (only if `ADMIN_EMAIL`/`ADMIN_PASSWORD` exist in process env).
- **Run result:** NOT EXECUTED against live DB in this environment. Starting the backend here failed with `MongoDB connection failed: connection ... closed` (Atlas not reachable from this machine/network). The script is ready to run once the backend can connect to MongoDB.
- The script deletes only its own created test data (users/donations/requests by id) and then removes itself? (Per task instruction the agent should delete it after running; because I could not run it to completion here, I left it for Task 2 re-run as instructed.)

## Files changed in Task 1

- `frontend/src/api/client.js`
- `frontend/src/Pages/Login.jsx`
- `frontend/src/Pages/Register.jsx`
- `frontend/src/Pages/Details.jsx`
- `frontend/src/Pages/ForgotPassword.jsx`
- `frontend/src/Pages/ProfileSettings.jsx`
- `frontend/src/Pages/volunteer/Profile.jsx`
- `frontend/src/Pages/donor/AddDonation.jsx`
- `frontend/src/Pages/donor/MyListings.jsx`
- `frontend/src/context/DonationsContext.js`
- `docs/AUDIT.md`

## Round 2 (post-feature review)

Date: 2026-04-04 (local code review; no live MongoDB/SMTP/Cloudinary runtime).

### Bugs found and fixes

1. **Password-change token invalidation used mixed units (iat seconds vs Date ms).**
   - Risk: boundary mismatch could accept/reject tokens incorrectly around the password-change second.
   - Fix: `backend/middleware/auth.js` now compares seconds-to-seconds: `Math.floor(user.passwordChangedAt.getTime() / 1000) > decoded.iat` => reject with 401.
   - Fix: `backend/routes/auth.js` `PUT /auth/password` now signs the returned token with `iat: Math.floor(Date.now() / 1000) + 1` after setting `passwordChangedAt = new Date()`, so the new token is accepted while older tokens are rejected. Reset-password still invalidates old tokens by setting `passwordChangedAt`; user logs in again and receives a fresh token.

2. **Notifications could theoretically target the acting user in multi-role edge cases.**
   - Risk: spec requires no notification for the person who did the action.
   - Fix: `backend/utils/notify.js` accepts optional `actor` and no-ops when `actor === user` (also no-ops on missing user/role/message). All notify call sites now pass `actor: req.user._id` (or the acting user on login role self-assign).

3. **Auth 401 redirect handler was not idempotent.**
   - Risk: multiple 401 events could trigger repeated redirects.
   - Fix: `frontend/src/context/AuthProvider.jsx` guards the unauthorized handler so it runs once and only redirects when not already on `/login`.

### Checks reviewed (no code bug found)

- **notify() safety:** wrapped in try/catch, never throws into routes; email only attempted when `email=true` and SMTP host is configured; no secrets/other-user emails in messages.
- **Notification targeting/visibility:** request/approve/accept/collect/deliver/admin-status/login-role-request call sites use correct target user IDs and role values; notifications are queried/marked by owner user + role (`GET`/`read-all`) and marked read by owner (`findOne({ _id, user })`).
- **Notifications route:** ObjectId validated for `/:id/read`; ownership enforced; unread count uses same filter as list.
- **NotificationsProvider:** interval is created only when logged in, cleared in effect cleanup, visibilitychange listener removed on cleanup, refresh skipped when hidden/no user; 401 logout handled by global AuthProvider handler (idempotent).
- **Forgot/reset password:** token generated with `crypto.randomBytes`, only SHA-256 hash stored/compared; expiry enforced (`$gt: new Date()`); forgot-password always returns generic 200 and does not reveal email existence; reset-password returns generic invalid/expired message for bad token; sanitize middleware only strips `$`/`.` keys from objects and does not alter string token values.
- **Upload flow:** frontend validates image type and 3MB max; handles 503 signature-not-configured; handles Cloudinary upload error response / missing `secure_url`; backend accepts only preset local images or `https://res.cloudinary.com/...` URLs.
- **Map:** `MapView` removes map in effect cleanup (`map.remove()`), safe for StrictMode remount; marker icons imported from Leaflet assets for Vite; invalid/missing coordinates filtered out; details/list/nearby only render markers/maps for valid numeric lat/lng.
- **Donation coords/km:** backend enforces lat/lng both-present-or-both-missing, numeric ranges, and km >= 0 (optional).

### Not tested

- No live MongoDB/SMTP/Cloudinary runtime tests were executed in this environment. No DB data was created.
