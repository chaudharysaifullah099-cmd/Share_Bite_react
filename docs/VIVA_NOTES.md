# ShareBite Viva Notes (from the real code)

These notes are based on the current code in this repository.

## 1. Project overview and user flow

ShareBite is a MERN food-donation platform for Karachi. It helps connect people who have extra food with people who need it.

### Main users
- **Donor**: posts surplus food.
- **Receiver**: browses food and requests it.
- **Volunteer**: accepts approved requests, collects food, and delivers it.
- **Admin**: verifies/blocks roles and manages users/listings/requests.

### Main flow
1. A donor creates a donation (food details, pickup place/time, optional photo, optional map coordinates).
2. A receiver browses active donations and sends a request for one donation.
3. The donor sees incoming requests and approves or declines.
4. A volunteer sees approved assignments (no volunteer yet), accepts one, collects the food, then marks it delivered.
5. When collected, the donation status becomes `Collected` and it leaves the public active list.
6. Admin can verify/block role access and monitor users, donations, and requests.

Accounts are multi-role. One person can have more than one role (for example donor and receiver), but they choose one active role when logging in.

## 2. Architecture diagram (text), folder structure, and what each folder does

### Architecture (text)

```text
Browser (React + Vite + Bootstrap)
   |
   |  HTTP/JSON (fetch, Authorization: Bearer <JWT>)
   v
Express API (Node.js, ES modules)
   |
   |  Mongoose models/queries
   v
MongoDB

Optional external services (only when configured):
- SMTP server (nodemailer) for reset/notification emails
- Cloudinary direct upload (frontend uploads after backend signs request)
- OpenStreetMap tiles (Leaflet map display in frontend)
```

### Folder structure (main)

```text
ShareBite/
  backend/
    config/        -> MongoDB connection (db.js)
    middleware/    -> auth, role, sanitize
    models/        -> Mongoose schemas/models
    routes/        -> API route handlers
    utils/         -> mailer and notification helper
    scripts/       -> checkEnv, testMail, e2e, cleanupDemoData
    server.js      -> app startup, middleware, route mounting, error handling
  frontend/
    src/
      api/         -> fetch wrappers for backend endpoints
      components/  -> reusable UI (Navbar, Topbar, cards, map, etc.)
      context/     -> React context + providers (Auth, Donations, Saved, Notifications)
      hooks/       -> custom hook (useLocalStorage)
      Pages/       -> public and dashboard pages
      Data/        -> static frontend data (categories/roles/areas)
      utils/       -> frontend helpers (geo distance)
  docs/            -> audit, test checklist, deploy checklist, viva notes
```

## 3. Database: collections, fields, and multi-role design

### Collections (Mongoose models)

#### `users` (`backend/models/User.js`)
- `name` (String, required, trimmed)
- `email` (String, required, unique, lowercase, trimmed)
- `password` (String, required, bcrypt hash)
- `phone` (String, trimmed)
- `area` (String, trimmed)
- `roles` (array of role entries)
  - `role` (`donor|receiver|volunteer|admin`)
  - `status` (`pending|verified|blocked`, default `pending`)
- `resetPasswordToken` (String, SHA-256 hash, `select: false`)
- `resetPasswordExpires` (Date, `select: false`)
- `passwordChangedAt` (Date)
- timestamps (`createdAt`, `updatedAt`)

Indexes: `roles.role + roles.status`, `createdAt`.

#### `donations` (`backend/models/Donation.js`)
- `title` (String, required)
- `category` (`Bakery|Prepared Meals|Produce`, required)
- `quantity` (String, required)
- `pickup` (String, required)
- `place` (String, required)
- `km` (Number, min 0, default 0)
- `img` (String, default `/images/card1.jpg`)
- `lat` (Number, optional, -90..90)
- `lng` (Number, optional, -180..180)
- `description` (String, default empty)
- `status` (`Active|Collected`, default `Active`)
- `donor` (ObjectId ref `User`, required)
- timestamps

Indexes: `status+category+createdAt`, `donor+status+createdAt`.

#### `requests` (`backend/models/Request.js`)
- `donation` (ObjectId ref `Donation`, required)
- `receiver` (ObjectId ref `User`, required)
- `volunteer` (ObjectId ref `User`, default null)
- `status` (`Pending|Approved|Declined|Collected|Delivered`, default `Pending`)
- `note` (String, default empty)
- timestamps

Indexes: `donation+receiver`, `status+volunteer+createdAt`, `receiver+status+createdAt`.

#### `notifications` (`backend/models/Notification.js`)
- `user` (ObjectId ref `User`, required, indexed)
- `role` (String)
- `type` (String)
- `message` (String, required)
- `link` (String)
- `read` (Boolean, default false)
- timestamps

Index: `user+role+read+createdAt`.

### Why multi-role design (`roles` array)
One real person may use the app in different ways. Instead of creating multiple accounts, the app stores roles inside one user document:
- each role has its own `status` (`pending/verified/blocked`)
- login chooses one active role
- JWT stores active role (`{id, role}`)
- middleware checks that role exists and is not blocked
This keeps one identity (same email/password/profile) while allowing role-based access.

## 4. Authentication and security

- **Password hashing:** `bcryptjs` hashes passwords (`hash(..., 10)`) on register/reset/change password. Login compares with `bcrypt.compare`.
- **JWT with active role:** login signs `{ id: user._id, role: activeRole }` with `JWT_SECRET`, expiry `7d`.
- **protect middleware:** reads `Authorization: Bearer <token>`, verifies JWT, loads user from DB (without password), rejects missing/invalid token, missing user, unavailable role, blocked role. It puts a plain object in `req.user` (`_id, name, email, phone, area, role, status, roles`).
- **authorize middleware:** checks `req.user.role` is allowed for the route.
- **Per-role blocking:** blocked role cannot pass `protect`; login also blocks a blocked role.
- **Password change invalidates old tokens:** `passwordChangedAt` is set on reset/change password. `protect` rejects tokens where token `iat` is older than `passwordChangedAt` (seconds comparison). Change-password returns a new token issued after the password-change second boundary.
- **Reset tokens stored hashed:** forgot-password generates random token, stores only SHA-256 hash + 1 hour expiry; reset-password hashes incoming token and matches hash + unexpired record.
- **No email enumeration:** forgot-password always returns the same generic 200 message.
- **Rate limiting:** global `/api` limiter, stricter login/register limiters, strict forgot/reset limiters. In local test mode only (`E2E_SKIP_RATE_LIMIT=true` and not production) limiters can be skipped; server refuses to start if this flag is set in production.
- **Helmet:** sets security headers.
- **CORS allowlist:** only origins from `CLIENT_ORIGIN` are allowed (plus requests with no Origin header).
- **NoSQL injection sanitizer:** middleware removes object keys starting with `$` or containing `.` from body/query/params.
- **Input validation:** routes validate required fields, types, lengths, enum values, ObjectIds, image URLs, lat/lng ranges, and password rules.
- **No secret leakage:** startup checks report missing/short env vars by name only; `.env` files are not read/printed by project scripts; mailer logs only error messages/status, not secrets.

## 5. Frontend

### Routing
- `BrowserRouter` wraps app in `main.jsx`.
- `App.jsx` uses `Routes`/`Route`.
- Nested public layout route uses `Layout` + `Outlet`.
- Nested dashboard layouts use `DashboardLayout` + `Outlet` per role.
- `NavLink` is used for active nav links.
- Dynamic route: `/details/:id` uses `useParams()`.
- Back button on details uses `useNavigate()`.
- Unknown public path shows `NotFound` (404).
- `ProtectedRoute` redirects logged-out users to `/login` and wrong-role users to their own dashboard.
- Reset password page route: `/reset-password/:token`.

### React hooks used (examples)
- `useState`: forms, loading/error/success states, UI toggles (e.g. Login/Register/Details/List/NotificationBell).
- `useEffect`: data loading and subscriptions. Cleanup examples: clock interval in `Home.jsx`, unauthorized event listener in `AuthProvider.jsx`, notifications interval + visibility listener in `NotificationsProvider.jsx`, Leaflet map `map.remove()` cleanup in `MapView.jsx`.
- `useRef`: search focus (`List.jsx`), map container/map instance (`MapView.jsx`), notification dropdown outside-click ref (`NotificationBell.jsx`).
- `useContext`: pages/components consume `AuthContext`, `SavedContext`, `DonationsContext`, `NotificationsContext`.
- `useMemo`: filtered donation lists (`List.jsx`, `NearbyDonations.jsx`, `DonationsProvider` values), derived analytics (`ImpactAnalytics.jsx`).
- `useCallback`: stable handlers in providers (`AuthProvider`, `DonationsProvider`, `SavedProvider`, `NotificationsProvider`).
- `React.memo`: `DonationCard.jsx` is memoized.
- Custom hook: `useLocalStorage` (`hooks/useLocalStorage.jsx`) used by `AuthProvider` and `SavedProvider`.
- `lazy` + `Suspense`: `MapView` is lazy-loaded in `Details.jsx`, `List.jsx`, and `receiver/NearbyDonations.jsx` with a "Loading map..." fallback.

### Context providers
- `AuthProvider`: session `{token,user}`, login/register/logout, updateUser/setToken.
- `DonationsProvider`: public donations list, loading/error/reload.
- `SavedProvider`: saved donation IDs in localStorage.
- `NotificationsProvider`: notifications/unread count/refresh/mark read/mark all read.

## 6. API endpoints

| Method | Path | Who can call | What it does |
|---|---|---|---|
| GET | `/` | Public | API running message |
| GET | `/api/health` | Public | Health check |
| POST | `/api/auth/register` | Public | Register account (no role assigned) |
| POST | `/api/auth/login` | Public | Login and select/create self-assignable role |
| POST | `/api/auth/forgot-password` | Public | Request password reset link (generic response) |
| POST | `/api/auth/reset-password` | Public | Reset password using hashed token |
| GET | `/api/auth/me` | Logged in | Get current user/profile for active role |
| PUT | `/api/auth/profile` | Logged in | Update own name/phone/area |
| PUT | `/api/auth/password` | Logged in | Change password, invalidate old tokens, return new token |
| GET | `/api/donations` | Public | List active donations (search/category) |
| GET | `/api/donations/mine` | Donor | List donor's own donations |
| GET | `/api/donations/:id` | Public | Get one donation |
| POST | `/api/donations` | Donor | Create donation |
| PUT | `/api/donations/:id` | Donor owner/Admin | Update donation |
| DELETE | `/api/donations/:id` | Donor owner/Admin | Delete donation |
| POST | `/api/requests` | Receiver | Create request for active donation |
| GET | `/api/requests/mine` | Receiver | List receiver's requests |
| GET | `/api/requests/incoming` | Donor | List requests for donor's donations |
| GET | `/api/requests/assignments` | Volunteer | List approved unassigned requests |
| GET | `/api/requests/pickups` | Volunteer | List volunteer's pickups |
| PATCH | `/api/requests/:id` | Donor owner | Approve/decline pending request |
| PATCH | `/api/requests/:id/accept` | Volunteer | Accept approved request |
| PATCH | `/api/requests/:id/collect` | Volunteer | Mark accepted request collected |
| PATCH | `/api/requests/:id/deliver` | Volunteer | Mark collected request delivered |
| GET | `/api/uploads/signature` | Donor | Return Cloudinary signed upload params (or 503 if not configured) |
| GET | `/api/notifications` | Logged in | List latest notifications for user+role and unread count |
| PATCH | `/api/notifications/read-all` | Logged in | Mark user+role notifications as read |
| PATCH | `/api/notifications/:id/read` | Logged in | Mark one owned notification as read |
| GET | `/api/admin/users` | Admin | List users with filters |
| PATCH | `/api/admin/users/:id` | Admin | Verify/block/unblock a non-admin role |
| GET | `/api/admin/donations` | Admin | List all donations |
| GET | `/api/admin/requests` | Admin | List all requests (optional status filter) |
| GET | `/api/admin/stats` | Admin | Dashboard stats |

## 7. Likely viva questions (short answers) and honest limitations

### 40 likely viva questions

1. **What problem does ShareBite solve?** It connects donors, receivers, and volunteers so surplus food can be requested and delivered instead of wasted.
2. **Why MERN?** React for UI, Express/Node for API, MongoDB/Mongoose for flexible document data.
3. **What is the main donation flow?** Donor creates donation -> receiver requests -> donor approves/declines -> volunteer accepts/collects/delivers.
4. **Why multi-role instead of separate accounts?** One person can act in different roles; one account keeps identity while roles/statuses stay separate.
5. **Where is active role stored?** In JWT payload as `{id, role}` and in frontend session.
6. **How does protected routing work?** `ProtectedRoute` checks AuthContext user and allowed role, then redirects.
7. **What does `protect` middleware do?** Verifies JWT, loads user, checks role exists and not blocked, sets `req.user`.
8. **What does `authorize` do?** Allows only specific roles (e.g. donor/admin).
9. **How are passwords stored?** As bcrypt hashes, never plain text.
10. **Why bcrypt?** It is a one-way hashing algorithm designed for passwords.
11. **What happens on wrong login password?** API returns 401 invalid credentials.
12. **How does forgot password avoid leaking users?** It always returns the same generic 200 message.
13. **How is reset token stored?** Only SHA-256 hash is stored; raw token is emailed/logged for dev.
14. **Why hash reset token?** If DB is leaked, raw reset tokens are not exposed.
15. **How are old tokens invalidated after password change?** `passwordChangedAt` is saved and `protect` rejects older `iat` tokens.
16. **Why compare iat and passwordChangedAt in seconds?** JWT `iat` is seconds; Date is ms, so code converts Date to seconds.
17. **Can a blocked role use API?** No, `protect` rejects blocked role.
18. **How is CORS handled?** Allowlist from `CLIENT_ORIGIN`; others blocked.
19. **What does sanitize middleware prevent?** Basic MongoDB operator injection via `$` keys / dotted keys.
20. **Why rate limiting?** To reduce brute-force/spam and abuse.
21. **What is `useEffect` cleanup used for?** Clearing intervals/listeners and removing Leaflet map.
22. **Why `useMemo` in List page?** To compute filtered list only when search/category/data change.
23. **Why `React.memo` for DonationCard?** Avoid unnecessary re-renders when props unchanged.
24. **What is `useLocalStorage`?** A custom hook that syncs React state with localStorage.
25. **Why context?** To share auth/saved/donations/notifications state across components.
26. **How does details page get ID?** `useParams()` reads `/details/:id`.
27. **How does back button work?** `useNavigate()` navigates to listings.
28. **What happens on unknown URL?** `NotFound` page is rendered.
29. **How are images handled safely?** Backend validates allowed image sources; frontend shows fallback on image error.
30. **How does Cloudinary upload work?** Backend signs params; frontend uploads directly to Cloudinary; backend stores returned secure URL.
31. **What if Cloudinary is not configured?** Signature endpoint returns 503 and UI falls back to preset images.
32. **How do notifications work?** Backend creates notification records; frontend polls every 30 seconds and shows bell/page.
33. **Are notifications real-time?** No, they are polled (not WebSocket).
34. **How is notification ownership enforced?** Routes filter by logged-in user (and role for list/read-all); read-one checks owner.
35. **How is map implemented?** Plain Leaflet in a React component with OSM tiles; lazy-loaded.
36. **Why lazy-load MapView?** To keep main bundle smaller and load Leaflet only when needed.
37. **How is real distance calculated?** Haversine formula in frontend when browser location is available.
38. **Is browser location stored on server?** No, it is used only in browser for sorting/display.
39. **What scripts help local testing?** `check:env`, `test:mail`, `e2e` (local only), `cleanup:demo` dry-run/confirm.
40. **How do you deploy?** Backend on Render (`render.yaml`), frontend on Vercel, set env vars, run safe script order.

### Honest limitations and future work

- No real-time chat between users.
- Notifications are polling-based (every 30 seconds), not real-time push/WebSockets.
- Email features depend on SMTP configuration; if missing, email is skipped.
- Photo upload depends on Cloudinary configuration; preset images are fallback.
- No online payment/donation money flow.
- No advanced admin analytics/audit logs beyond current screens.
- Browser geolocation depends on user permission and device support.
- E2E script is API-focused and local; it does not replace full browser/manual QA.
- Some production concerns (monitoring, backups automation, CI/CD tests) can be improved.
