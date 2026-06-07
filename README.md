# ⭐ StarVnt — Vendor Booking Dashboard

> A production-ready full-stack Vendor Booking Dashboard for event professionals. Built with React + Vite, Node.js + Express, and MongoDB.

![StarVnt Dashboard](https://placehold.co/1200x630/6366f1/ffffff?text=StarVnt+Vendor+Dashboard)

---

## ✨ Features

### Core
- 🔐 **JWT Auth** — Register/Login with access + refresh token rotation, HttpOnly cookies
- 👤 **Vendor Profile CRUD** — Company info, pricing, service areas, social links, portfolio
- 📬 **Inquiry Management** — Cards, filters, search, status updates, notes, AI summaries
- 📊 **Analytics Dashboard** — Revenue, conversion rate, monthly charts (Recharts)
- 📅 **Calendar View** — Monthly booking calendar with event dots
- 🔔 **Notification System** — Real-time polling, mark read, type icons
- 🗒️ **Activity Logs** — Full audit trail of user actions

### Bonus / Advanced
- 🤖 **AI Inquiry Summarizer** — Auto-generates smart summaries per inquiry
- 💡 **Vendor Recommendations** — Category + rating-based matching algorithm
- 🌗 **Dark / Light Mode** — System-aware, persisted to localStorage
- 📤 **Export to CSV** — One-click inquiry export
- ⚡ **Code Splitting** — Lazy-loaded pages via React.lazy + Suspense
- 🛡️ **Security** — Helmet, rate limiting, mongo-sanitize, bcrypt, input validation
- 📱 **Mobile-first** — Responsive sidebar, collapsible nav, touch-friendly

---

## 🧱 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite 5 |
| Styling | Tailwind CSS 3 + Framer Motion |
| State | Context API + useReducer |
| HTTP | Axios (with interceptors) |
| Charts | Recharts |
| Routing | React Router v6 |
| Backend | Node.js + Express 4 |
| Database | MongoDB + Mongoose 8 |
| Auth | JWT (access + refresh) + bcryptjs |
| Security | Helmet, express-rate-limit, mongo-sanitize |
| Deploy | Vercel (FE) + Render (BE) + MongoDB Atlas |

---

## 📁 Project Structure

```
starvnt/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── layout/       # DashboardLayout, Sidebar, Header
│   │   │   └── shared/       # StatCard, Modal, Badge, EmptyState, LoadingScreen
│   │   ├── context/          # AuthContext, ThemeContext
│   │   ├── hooks/            # useInquiries, useAnalytics, useNotifications, useVendorProfile
│   │   ├── pages/            # LoginPage, RegisterPage, DashboardPage, InquiriesPage, …
│   │   ├── services/         # api.js — Axios instance + all API methods
│   │   └── utils/            # helpers.js
│   ├── index.html
│   ├── tailwind.config.js
│   └── vite.config.js
│
└── backend/
    ├── controllers/          # auth, vendor, inquiry, analytics, notification
    ├── middleware/           # auth.middleware.js
    ├── models/               # User, VendorProfile, Inquiry, Notification, ActivityLog
    ├── routes/               # auth, vendor, inquiry, analytics, notification, activity, user
    ├── seeds/                # index.js — demo data seeder
    ├── utils/                # jwt.utils.js, ai.utils.js
    └── server.js
```

---

## 🚀 Installation

### Prerequisites
- Node.js ≥ 18
- MongoDB (local or Atlas)
- npm or yarn

### 1. Clone & install

```bash
git clone https://github.com/yourusername/starvnt.git
cd starvnt

# Backend
cd backend
npm install
cp .env.example .env   # fill in your values

# Frontend
cd ../frontend
npm install
cp .env.example .env.local
```

### 2. Configure environment

**Backend `.env`:**
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/starvnt
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRES_IN=15m
JWT_REFRESH_SECRET=your_refresh_secret_here
JWT_REFRESH_EXPIRES_IN=7d
FRONTEND_URL=http://localhost:5173
```

**Frontend `.env.local`:**
```env
VITE_API_URL=http://localhost:5000/api
```

### 3. Seed the database

```bash
cd backend
npm run seed
```

This creates:
| Role   | Email                  | Password      |
|--------|------------------------|---------------|
| Admin  | admin@starvnt.com      | Admin@12345   |
| Vendor | aria@starvnt.com       | Vendor@12345  |
| Vendor | marcus@starvnt.com     | Vendor@12345  |
| Vendor | sofia@starvnt.com      | Vendor@12345  |
| Vendor | james@starvnt.com      | Vendor@12345  |

### 4. Run development servers

```bash
# Terminal 1 — Backend
cd backend && npm run dev

# Terminal 2 — Frontend
cd frontend && npm run dev
```

Open **http://localhost:5173**

---

## 🌐 API Routes

### Auth
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/auth/register` | Register vendor |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/refresh` | Refresh access token |
| POST | `/api/auth/logout` | Logout (clears cookie) |
| GET  | `/api/auth/me` | Get current user |

### Vendors
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/vendors/me` | Get my profile |
| POST | `/api/vendors/me` | Create profile |
| PUT | `/api/vendors/me` | Update profile |
| PATCH | `/api/vendors/me/availability` | Toggle availability |
| GET | `/api/vendors/recommendations` | AI recommendations |

### Inquiries
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/inquiries` | List (filter/search/paginate) |
| GET | `/api/inquiries/:id` | Single inquiry |
| POST | `/api/inquiries/vendor/:vendorId` | Create (public) |
| PATCH | `/api/inquiries/:id/status` | Update status |
| PATCH | `/api/inquiries/:id/notes` | Update notes |
| DELETE | `/api/inquiries/:id` | Delete |

### Analytics
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/analytics/stats` | Dashboard KPIs |
| GET | `/api/analytics/monthly` | Monthly chart data |
| GET | `/api/analytics/status-breakdown` | Pie chart data |

### Notifications
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/notifications` | All notifications |
| PATCH | `/api/notifications/:id/read` | Mark read |
| PATCH | `/api/notifications/read-all` | Mark all read |
| DELETE | `/api/notifications/:id` | Delete |

---

## 🔐 Authentication Flow

```
1. Register / Login → server issues:
   - accessToken  (15 min, returned in JSON body)
   - refreshToken (7 days, stored in HttpOnly cookie)

2. Frontend stores accessToken in localStorage
   Axios interceptor attaches it as Bearer header

3. On 401 TOKEN_EXPIRED:
   - Interceptor calls POST /auth/refresh (sends cookie)
   - Gets new accessToken, retries original request

4. Logout:
   - Clears refreshToken in DB
   - Clears cookie
   - Removes localStorage token
```

---

## 🗄️ Database Architecture

```
User ──────────── VendorProfile (1:1)
                       │
                       └─── Inquiry[] (1:many)
                       
User ──────────── Notification[] (1:many)
User ──────────── ActivityLog[] (1:many)
```

---

## ☁️ Deployment

### Frontend → Vercel
```bash
cd frontend
npm run build
# Push to GitHub → connect repo on vercel.com
# Set env: VITE_API_URL=https://your-backend.onrender.com/api
```

### Backend → Render
1. Create new **Web Service** on render.com
2. Connect GitHub repo, set root to `/backend`
3. Build: `npm install`, Start: `node server.js`
4. Add environment variables from `.env`

### Database → MongoDB Atlas
1. Create free cluster at mongodb.com/atlas
2. Whitelist `0.0.0.0/0` (or Render IPs)
3. Copy connection string → `MONGO_URI` env var

---

## 🔮 Future Improvements

- [ ] Real-time notifications with Socket.io
- [ ] Stripe payment integration
- [ ] Multi-image portfolio upload (Cloudinary)
- [ ] Two-factor authentication (TOTP)
- [ ] Email notifications (Nodemailer)
- [ ] Client-facing booking page (public URL per vendor)
- [ ] Admin panel for vendor verification
- [ ] Mobile app (React Native)
- [ ] OpenAI GPT-4 real inquiry summarization
- [ ] Webhook system for payment events
- [ ] Review & rating system from clients
- [ ] Recurring bookings & contracts

---

## 📄 License

MIT © StarVnt 2025
