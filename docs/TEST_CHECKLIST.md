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

## Donor flow
- [ ] Login as donor. Sidebar links all open (Overview, Add Donation, My Listings, Incoming Requests, Pickup Schedule, Donation History, Impact Analytics, Profile). No dead links.
- [ ] Add Donation: submit empty form -> validation errors. Fill valid form -> success message; listing appears in My Listings.
- [ ] My Listings: edit title and save; delete a listing (confirm dialog).
- [ ] Home/Browse shows the new active listing.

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

## Admin flow (use seeded admin account)
- [ ] Login as Admin. Sidebar links work (Overview, User Management, Donor Verification, Receiver Verification, Food Listings, Donation Requests, Volunteer Management, Profile).
- [ ] Overview shows stats.
- [ ] User Management: search/filter works; verify/block/unblock a role (not admin/self).
- [ ] Donor/Receiver/Volunteer Verification pages show pending roles and approve/reject works.
- [ ] Food Listings shows donations; remove works.
- [ ] Donation Requests shows requests with status filter.

## Error/edge cases
- [ ] While logged in, delete the token from localStorage and click a protected action -> you are logged out and sent to /login (401 handling).
- [ ] Open a donor-only page while logged in as receiver -> redirected to receiver dashboard.
- [ ] Open a protected page while logged out -> redirected to /login.
- [ ] Images that fail to load show a neutral fallback block (no broken image icon).
- [ ] Buttons show disabled/loading state during requests; backend errors display on screen.