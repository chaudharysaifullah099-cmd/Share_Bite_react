# ShareBite

ShareBite is a MERN food-donation platform for Karachi. It connects food donors, receivers, volunteers, and admins so surplus food can be listed, requested, picked up, and delivered safely.

## Roles and flow

- **Donor**: lists surplus food (title, category, quantity, pickup time, place).
- **Receiver**: browses active donations and requests food.
- **Donor**: approves or declines incoming requests for their own donations.
- **Volunteer**: accepts an approved request, collects the food, and marks it delivered.
- **Admin**: verifies/blocks roles, manages users, and reviews listings/requests.

Main flow: donor creates donation -> receiver requests it -> donor approves -> volunteer accepts -> volunteer collects -> volunteer delivers -> donation becomes collected and leaves the public list.

Accounts are multi-role. A user registers once, then chooses a role when logging in. If a role is new for that account (donor/receiver/volunteer), it is added as **pending** until an admin verifies it. The JWT contains `{ id, role }`.

## Folder structure

```text
ShareBite/
  backend/                 # Node/Express API (ES modules)
    config/                # MongoDB connection
    middleware/            # auth, role, sanitize
    models/                # User, Donation, Request (Mongoose)
    routes/                # auth, donations, requests, admin
    server.js
  frontend/                # React + Vite app
    public/images/         # static images
    src/
      api/                 # API client/helpers
      components/          # shared UI components
      context/             # auth, donations, saved contexts
      hooks/               # localStorage hook
      Pages/               # public + dashboard pages
  docs/                    # audit, test checklist, deploy checklist
```

## Run locally

### 1. Backend

```powershell
cd backend
npm install
```

Create `backend/.env` (see variables below), then run:

```powershell
npm run dev
```

Or production-style:

```powershell
npm start
```

The API runs on `http://localhost:5000` by default.

### 2. Frontend

```powershell
cd frontend
npm install
```

Create `frontend/.env` if needed:

```text
VITE_API_URL=http://localhost:5000/api
```

Then run:

```powershell
npm run dev
```

Build:

```powershell
npm run build
```

## Environment variables

### Backend (`backend/.env`)

| Name | Meaning |
|---|---|
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign JWTs (use a long random value, 32+ characters) |
| `CLIENT_ORIGIN` | Allowed frontend origin(s). Use one origin or several separated by commas (no trailing slash) |
| `PORT` | Port for the backend server (default `5000`) |
| `ADMIN_EMAIL` | Admin account email for the seed script |
| `ADMIN_PASSWORD` | Admin account password for the seed script |

### Frontend (`frontend/.env`)

| Name | Meaning |
|---|---|
| `VITE_API_URL` | Backend API base URL (example: `http://localhost:5000/api`) |

## Demo accounts (no passwords)

Use the accounts already present in your local/provided database if you have them. Passwords are not listed here.

| Role | Email |
|---|---|
| Donor | `donor@sharebite.com` |
| Receiver | `receiver@sharebite.com` |
| Volunteer | `volunteer@sharebite.com` |
| Admin | `admin@sharebite.com` |

## API routes

| Method | Route | Auth | Purpose |
|---|---|---|---|
| GET | `/` | Public | API status message |
| GET | `/api/health` | Public | Health check |
| POST | `/api/auth/register` | Public | Register a new account |
| POST | `/api/auth/login` | Public | Log in and select role |
| GET | `/api/auth/me` | Logged in | Get current user from token |
| GET | `/api/donations` | Public | List active donations (`?search=&category=`) |
| GET | `/api/donations/mine` | Donor | List my donations |
| GET | `/api/donations/:id` | Public | Get one donation |
| POST | `/api/donations` | Donor | Create donation |
| PUT | `/api/donations/:id` | Donor owner/Admin | Update donation |
| DELETE | `/api/donations/:id` | Donor owner/Admin | Delete donation |
| POST | `/api/requests` | Receiver | Create request for a donation |
| GET | `/api/requests/mine` | Receiver | My requests |
| GET | `/api/requests/incoming` | Donor | Requests on my donations |
| GET | `/api/requests/assignments` | Volunteer | Approved requests waiting for volunteer |
| GET | `/api/requests/pickups` | Volunteer | My accepted pickups |
| PATCH | `/api/requests/:id` | Donor | Approve/decline a pending request |
| PATCH | `/api/requests/:id/accept` | Volunteer | Accept an approved request |
| PATCH | `/api/requests/:id/collect` | Volunteer | Mark collected |
| PATCH | `/api/requests/:id/deliver` | Volunteer | Mark delivered |
| GET | `/api/admin/users` | Admin | List users (`?role=&status=&search=`) |
| PATCH | `/api/admin/users/:id` | Admin | Verify/block a user role |
| GET | `/api/admin/donations` | Admin | List all donations |
| GET | `/api/admin/requests` | Admin | List all requests (`?status=`) |
| GET | `/api/admin/stats` | Admin | Dashboard stats |

## Scripts

### Backend

- `npm run dev` - start backend with nodemon
- `npm start` - start backend with Node
- `npm run seed:admin` - create/update the admin account from `ADMIN_EMAIL` / `ADMIN_PASSWORD`
- `npm run setup:collections` - create/validate MongoDB collections
- `npm run seed:donations` - seed sample donations (only if you need demo data)

Note: `migrateRoles.js` was a one-time migration and is already done; do not run it as part of normal setup.

### Frontend

- `npm run dev` - start Vite dev server
- `npm run build` - production build
- `npm run lint` - run ESLint
- `npm run preview` - preview production build
