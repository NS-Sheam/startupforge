# StartupForge — Startup Team Builder Platform

> A full-stack platform where startup founders publish ideas, build teams, and recruit collaborators.

## 🚀 Live Demo

- **Client:** [https://startupforge-client.vercel.app](https://startupforge-client.vercel.app)
- **Server:** [https://startupforge-server.railway.app](https://startupforge-server.railway.app)

---

## 📁 Project Structure

```
A10-C02-Startup-Team-builder/
├── client/          # Next.js 14 (App Router)
└── server/          # Express.js REST API
```

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14, TypeScript, TailwindCSS, Framer Motion |
| Backend | Express.js, Node.js |
| Database | MongoDB (Mongoose) |
| Authentication | Better Auth (credential + Google OAuth) |
| Authorization | JWT in HTTPOnly cookies |
| Payment | Stripe Checkout |
| State | React Query + Context API |
| Charts | Recharts |
| Forms | React Hook Form |

---

## 🔧 Environment Setup

### Server (`server/.env`)
```env
PORT=8080
MONGODB_URI=your_mongodb_uri
JWT_SECRET=your_jwt_secret
BETTER_AUTH_SECRET=your_better_auth_secret
BETTER_AUTH_URL=http://localhost:3000
CLIENT_URL=http://localhost:3000
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
```

### Client (`client/.env.local`)
```env
NEXT_PUBLIC_API_URL=http://localhost:8080
BETTER_AUTH_SECRET=your_better_auth_secret
BETTER_AUTH_URL=http://localhost:3000
NEXT_PUBLIC_BETTER_AUTH_URL=http://localhost:3000
MONGODB_URI=your_mongodb_uri
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
```

---

## 📦 Installation & Running

### Server
```bash
cd server
npm install
npm run dev   # Development with nodemon
npm start     # Production
```

### Client
```bash
cd client
npm install
npm run dev   # Development (http://localhost:3000)
npm run build && npm start  # Production
```

---

## 🏗 Features

### Authentication
- ✅ Email/Password registration and login via **Better Auth**
- ✅ Google OAuth via Better Auth
- ✅ JWT issued to HTTPOnly cookie on Express server
- ✅ Route protection with Next.js middleware
- ✅ Password validation (min 6 chars, uppercase, lowercase)

### Roles
| Role | Capabilities |
|---|---|
| **Founder** | Create startup, post opportunities (3 free / unlimited with premium), review applications |
| **Collaborator** | Browse startups, apply to opportunities, track applications |
| **Admin** | Manage all users (block/unblock), manage startups (approve/reject), view transactions |

### Pages
- 🏠 **Home** — Hero, Stats, Featured Startups, Featured Opportunities, Why Join, Testimonials
- 🚀 **Browse Startups** — Search, industry filter, paginated grid
- 🔍 **Startup Details** — Full info, open roles
- 💼 **Browse Opportunities** — Sidebar filters (search, work type, industry), server-side pagination
- 👤 **Login / Register** — Credential + Google, role selection
- 📊 **Dashboards** — Role-specific overviews with charts

### Payment (Stripe)
- Founders limited to 3 free opportunity postings
- Premium plan ($29.99 one-time) unlocks unlimited postings
- Stripe Checkout integration with webhook support

### Search & Filter (Challenge Requirements)
- MongoDB `$regex` for role title and skill search
- MongoDB `$in` for work type and industry filtering
- Server-side pagination with `skip()` and `limit()`

### Animations
- Framer Motion animations on Home page hero
- Staggered card reveal on Featured sections
- Hover micro-animations on all cards

---

## 🗄 Database Collections

| Collection | Key Fields |
|---|---|
| `users` | name, email, image, role, isBlocked, isPremium, skills, bio |
| `startups` | startup_name, logo, industry, description, funding_stage, founder_email, status |
| `opportunities` | startup_id, role_title, required_skills, work_type, commitment_level, deadline |
| `applications` | opportunity_id, applicant_email, portfolio_link, motivation, status |
| `payments` | user_email, amount, transaction_id, payment_status, paid_at |

---

## 🔌 API Endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/jwt` | Public | Issue JWT from Better Auth session |
| POST | `/api/auth/register` | Public | Register user in DB |
| POST | `/api/auth/logout` | Public | Clear JWT cookie |
| GET | `/api/users` | Admin | All users |
| PATCH | `/api/users/:id/block` | Admin | Block/unblock user |
| PATCH | `/api/users/profile` | JWT | Update profile |
| GET | `/api/startups` | Public | List startups (paginated) |
| POST | `/api/startups` | Founder | Create startup |
| PATCH | `/api/startups/:id` | Founder | Update startup |
| DELETE | `/api/startups/:id` | Founder | Delete startup |
| PATCH | `/api/startups/:id/status` | Admin | Approve/reject |
| GET | `/api/opportunities` | Public | List (search, filter, paginate) |
| POST | `/api/opportunities` | Founder | Create opportunity |
| PATCH | `/api/opportunities/:id` | Founder | Update |
| DELETE | `/api/opportunities/:id` | Founder | Delete |
| POST | `/api/applications` | JWT | Apply to opportunity |
| GET | `/api/applications/mine` | JWT | My applications |
| GET | `/api/applications/founder` | Founder | Applications for my opps |
| PATCH | `/api/applications/:id/status` | Founder | Accept/reject application |
| GET | `/api/founder/stats` | Founder | Dashboard stats |
| GET | `/api/admin/stats` | Admin | Admin overview stats |
| POST | `/api/payments/create-checkout` | Founder | Stripe checkout session |
| POST | `/api/payments/webhook` | Public | Stripe webhook |
| POST | `/api/payments/verify` | JWT | Verify payment after redirect |
| GET | `/api/payments` | Admin | All transactions |

---

## 📱 Responsive Design

- ✅ Mobile (320px+)
- ✅ Tablet (768px+)
- ✅ Desktop (1280px+)
- ✅ Collapsible sidebar on dashboard

---

## 🎨 Design System

- **Theme:** Dark mode with glassmorphism
- **Primary Color:** Indigo (`#6366f1`)
- **Accent:** Purple (`#7c3aed`)
- **Typography:** Inter (Google Fonts)
- **Cards:** Glassmorphism with backdrop blur

---

## 🔐 Security

- MongoDB credentials in environment variables
- Better Auth secrets in environment variables
- JWT stored in HTTPOnly cookies (not accessible via JS)
- CORS restricted to client origin
- Admin and founder routes protected by role middleware

---

## 👤 Author

Built as part of the PH Hero B13 Assignment 10 — StartupForge Platform.
