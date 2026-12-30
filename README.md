# Md. Altaf Hossain Raju, PMP® — Executive Portfolio & Dynamic CMS

Official personal portfolio website and Content Management System (CMS) for **Md. Altaf Hossain Raju, PMP®** — Area Manager at Marico Bangladesh Limited, Founder of LinkedIn Community Bangladesh (LCB), and executive mentor.

Built with **Next.js 16 (Turbopack, React 19, Tailwind CSS v4)**, **Neon Serverless PostgreSQL**, and a secure executive administrative control panel.

---

## Key Features

- **Full-Spectrum Content Management**: 100% of the portfolio content (Hero, Bio, Impact Metrics, Career Timeline, Ventures, Competencies, Speaking, Credentials, Awards, Affiliations, Press Coverage, Testimonials, Contact Channels, and Site Settings) is manageable via an authenticated admin dashboard.
- **Dynamic Layout & Section Control**: Drag-and-drop ordering and instant visibility toggles for all 11 homepage sections.
- **Integrated Media Asset Vault**: Upload, catalog, search, and embed imagery across every section form with direct preview and alt text management.
- **Enterprise-Grade Security**: HS256 JWT tokens using WebCrypto `jose`, 10-round `bcryptjs` password hashing, Next.js 16 `proxy.ts` route protection, and forensic `activity_logs` audit trail.
- **Zero-Downtime Resilience**: Data Access Layer (`src/lib/dal.ts`) automatically falls back to curated static datasets if database connectivity is ever interrupted.
- **Executive Broadsheet Aesthetic**: Respects `DESIGN.md` guidelines with `Newsreader` editorial serifs, `Manrope` sans-serif hierarchy, subtle gold `#D4AF37` hairline borders, and full WCAG AA contrast.

---

## Technology Stack

- **Framework**: Next.js 16.4.3 (App Router, Turbopack, Partial Prerendering, Component Caching)
- **UI Library**: React 19.3.0, Lucide React, Framer Motion
- **Styling**: Tailwind CSS v4
- **Database**: PostgreSQL 16 hosted on Neon Serverless (`@neondatabase/serverless`)
- **Authentication**: JWT via `jose`, Password hashing via `bcryptjs`

---

## Getting Started

### 1. Clone & Install Dependencies

```bash
git clone https://github.com/thasan05/altaf-hossain-raju.git
cd altaf-hossain-raju
npm install
```

### 2. Configure Environment Variables

Create `.env.local` in the project root:

```env
DATABASE_URL="postgresql://user:password@your-host/neondb?sslmode=require"
# Generate with: openssl rand -hex 32
CMS_JWT_SECRET=""
# Used once by scripts/seed.js. The password needs at least 12 characters.
INITIAL_ADMIN_EMAIL=""
INITIAL_ADMIN_PASSWORD=""
NEXT_PUBLIC_SITE_URL="https://altafhossainraju.com"
```

`CMS_JWT_SECRET` signs admin sessions and must be at least 32 characters. There is no default: without it the public site works as usual and admin sign-in is switched off. Changing it signs everyone out.

### 3. Run Database Migrations & Seed Data

```bash
node scripts/migrate.js
node scripts/seed.js
```

### 4. Run Development Server

```bash
npm run dev
```

- Public Portfolio: [http://localhost:3000](http://localhost:3000)
- Administrative Panel: [http://localhost:3000/admin](http://localhost:3000/admin)

---

## Administrative Access

- **Login URL**: `/admin/login`
- **First admin user**: created by `node scripts/seed.js` from `INITIAL_ADMIN_EMAIL` and `INITIAL_ADMIN_PASSWORD`. There is no default account. Remove both values once the user exists.
- **Change a password**: Admin Panel -> Security -> Change Password, or `node scripts/set-admin-password.js`.
- **Too many attempts**: ten tries from one address in 15 minutes pauses sign-in for that address.

---

## Verification & Automated Testing

Run the full end-to-end audit test suite:

```bash
node scripts/verify-all.js
```

Run the unit tests (Node 22.18 or newer), linting checks and production build:

```bash
npm test
npm run lint
npm run build
```

---

## Documentation

For full architectural details, database schemas, and REST API specifications, refer to [CMS_DOCUMENTATION.md](./CMS_DOCUMENTATION.md).
