# ShareBite Manual Test Checklist

Use two terminals (backend + frontend). Test with fresh accounts you create.

## Setup
- [ ] Start backend: `cd backend` then `npm run dev` (or `npm start`). Confirm it prints "Server running..." and "MongoDB connected".
- [ ] Start frontend: `cd frontend` then `npm run dev`. Open the shown local URL.
- [ ] Confirm home page loads without console errors.

## Public pages (logged out)
- [ ] Home: shows hero, "Loading..." then listings (or empty state). Clock ticks and updates.
- [ ] Browse Food (`/list`): search box filters by title; category dropdown filters; "Go to Search" focuses the search box.
- [ ] Open a listing Details page: image shows (or neutral fallback block), details show, Back to listings works.
- [ ] Saved page: shows empty state when nothing saved; saving from List/Details makes it appear.
- [ ] How It Works / About / Contact pages load.
- [ ] Unknown URL shows 404 page with "Go to Home".
- [ ] Refresh on a details page keeps working.

## Register & Login
- [ ] Register a new account. Password rule is shown (8+ chars, letter + number). Wrong/weak password shows message.
- [ ] After register, you are sent to Login with a success message.
- [ ] Login as Donor role with the new account: lands on Donor dashboard. Navbar shows name, role badge, status badge (Pending), Dashboard, Switch role, Logout.
- [ ] Pending notice appears on dashboard ("waiting for admin verification").
- [ ] Switch role logs out and returns to Login.
- [ ] Login as Receiver role with same account: works (role self-assigned) and lands on Receiver dashboard.
- [ ] Login as Volunteer role with same account: works.
- [ ] Wrong password shows backend error (no crash).

## Forgot password / reset password
- [ ] From Login, click "Forgot password?" and open `/forgot-password`.
- [ ] Submit empty/invalid email: validation message shows.
- [ ] Submit a valid email: generic success message shows (same message even for unknown email).
- [ ] If SMTP is not configured (dev): backend console prints `Email not configured. Subject: ...` and the reset link/text (non-production).
- [ ] Open the reset link `/reset-password/:token`. Enter mismatched/weak passwords: validation errors show.
- [ ] Submit a valid new password: success message appears and you are redirected to Login.
- [ ] Log in with the new password: works. Old password no longer works.
- [ ] Try the same reset link again: shows invalid/expired link error.
- [ ] After password reset, an old logged-in session/token should be rejected (user is forced to log in again).

## Editable profile and change password
- [ ] Login and open Profile settings (donor/receiver/volunteer/admin).
- [ ] Profile shows name/phone/area editable; email and roles/status are read-only.
- [ ] Save invalid profile data (too short name, bad phone chars): error shown.
- [ ] Save valid profile changes: success message shows and navbar/dashboard name updates.
- [ ] Change password with wrong current password: backend error shown.
- [ ] Change password with weak/new mismatch: validation error shown.
- [ ] Change password with valid values: success shown, current session stays logged in.
- [ ] Log in again in another browser/incognito with old password: fails. New password works.

## Donor flow
- [ ] Login as donor. Sidebar links all open (Overview, Add Donation, My Listings, Incoming Requests, Pickup Schedule, Donation History, Impact Analytics, Profile). No dead links.
- [ ] Add Donation: submit empty form -> validation errors. Fill valid form -> success message; listing appears in My Listings.
- [ ] My Listings: edit title and save; delete a listing (confirm dialog).
- [ ] Home/Browse shows the new active listing.

## Image upload (Cloudinary or preset fallback)
- [ ] On Add Donation, preset image dropdown works and preview updates.
- [ ] If Cloudinary is NOT configured: upload control shows a friendly hint / preset fallback remains usable; creating donation with preset image works.
- [ ] If Cloudinary IS configured: select an image file (>3 MB rejected, non-image rejected), upload shows "Uploading..." then preview appears.
- [ ] Submit donation with uploaded image: listing shows uploaded image on Browse/Details/My Listings.
- [ ] Edit a listing image from My Listings (preset or upload): saved image updates.
- [ ] Broken image URL shows the neutral fallback block (no broken image icon).

## Receiver flow
- [ ] Login as receiver. Sidebar links work (Overview, Browse Food, Nearby Donations, My Requests, Pickup Schedule, Donation History, Saved Listings, Profile).
- [ ] Browse/Nearby: request a donation. Button disables while sending and shows result.
- [ ] My Requests: shows the request as Pending.
- [ ] Requesting the same donation again shows a friendly error (no crash).
- [ ] Saved Listings shows saved items.

## Donor approves
- [ ] Login as donor. Incoming Requests shows the receiver request.
- [ ] Approve the request. Status updates to Approved. Decline a different one (if any) shows Declined.

## Volunteer flow
- [ ] Login as volunteer. Sidebar links work (Overview, Available Assignments, My Pickups, Collection Verification, Delivery History, Profile).
- [ ] Available Assignments: accept the approved request. It moves to My Pickups.
- [ ] My Pickups: mark Collected, then mark Delivered. Buttons disable while running.
- [ ] Delivery History shows delivered item.

## After delivery
- [ ] Donor sees donation collected/history updated.
- [ ] Receiver sees request Delivered and Pickup/History updated.
- [ ] The collected donation no longer appears in public Browse/Home.

## Notifications
- [ ] Bell icon appears in dashboard topbar and public navbar when logged in.
- [ ] Receiver creates a request: donor gets an in-app notification linking to Incoming Requests.
- [ ] Donor approves/declines: receiver gets notification (approved also sends email when SMTP is configured).
- [ ] Volunteer accepts: donor and receiver get notifications.
- [ ] Volunteer collects: donor and receiver get notifications.
- [ ] Volunteer delivers: donor and receiver get notifications (receiver email when SMTP configured).
- [ ] Admin changes a role status: affected user gets notification (email when SMTP configured).
- [ ] User logs in with a new self-assignable role: admins get notification.
- [ ] Clicking a notification marks it read and navigates to its link.
- [ ] "Mark all as read" clears unread badge.
- [ ] Notifications page shows list, loading, empty, and error states.

## Map and real distance
- [ ] Add Donation form shows Area dropdown; selecting an area fills coordinates (place text can still be edited).
- [ ] Donation with coordinates shows a map on the Details page.
- [ ] Browse Food has List/Map toggle; Map view shows markers for donations with coordinates and popup links open details.
- [ ] Receiver Nearby Donations has List/Map toggle and "Use my location" button.
- [ ] "Use my location" asks permission only on click; denied/unsupported shows friendly message (no crash).
- [ ] When location is allowed, nearby donations show real distance and are sorted by it; donations without coordinates still appear.
- [ ] Donations without coordinates work normally in list/details (no map, stored km shown).

## Admin flow (use seeded admin account)
- [ ] Login as Admin. Sidebar links work (Overview, User Management, Donor Verification, Receiver Verification, Food Listings, Donation Requests, Volunteer Management, Profile).
- [ ] Overview shows stats.
- [ ] User Management: search/filter works; verify/block/unblock a role (not admin/self).
- [ ] Donor/Receiver/Volunteer Verification pages show pending roles and approve/reject works.
- [ ] Food Listings shows donations; remove works.
- [ ] Donation Requests shows requests with status filter.

## Impact analytics
- [ ] Donor Impact Analytics loads real numbers (total donations, collected donations, requests received, approved, delivered, delivery rate).
- [ ] Delivery rate shows 0% when there are no approved requests (no NaN/Infinity).
- [ ] Monthly chart shows last 6 months based on createdAt.
- [ ] Category breakdown shows real counts/percentages (no fake numbers).

## Error/edge cases
- [ ] While logged in, delete the token from localStorage and click a protected action -> you are logged out and sent to /login (401 handling).
- [ ] Open a donor-only page while logged in as receiver -> redirected to receiver dashboard.
- [ ] Open a protected page while logged out -> redirected to /login.
- [ ] Images that fail to load show a neutral fallback block (no broken image icon).
- [ ] Buttons show disabled/loading state during requests; backend errors display on screen.

## Local scripts (safe order)
- [ ] `cd backend` then `npm run check:env` (shows only set/missing/too short; no values).
- [ ] Start backend for local e2e with rate limit skip only in non-production PowerShell session: `$env:E2E_SKIP_RATE_LIMIT='true'; npm run dev`
- [ ] In another terminal run `npm run e2e` (uses only e2e*@example.com test accounts and cleans up what it created).
- [ ] Run `npm run cleanup:demo` (dry run) and only then `npm run cleanup:demo -- --confirm` if counts look right.
- [ ] Run `npm run test:mail you@example.com` only when SMTP is configured.
