# Md. Altaf Hossain Raju, PMP® — Executive Portfolio & Dynamic CMS

Official personal portfolio website and Content Management System (CMS) for **Md. Altaf Hossain Raju, PMP®** — Area Manager at Marico Bangladesh Limited, Founder of LinkedIn Community Bangladesh (LCB), and executive mentor.

Built with **Next.js 16 (Turbopack, React 19, Tailwind CSS v4)**, **Neon Serverless PostgreSQL**, and a secure executive administrative control panel.

---

## Key features

- Every part of the site is edited at `/admin`: drafts that save themselves, a live preview beside the form, and a history of published versions. If the same part was changed in another window or by someone else, the panel asks before replacing it.
- Sections can be reordered, hidden and given new headings.
- Photo library, contact messages, search, backup, and accounts for other people.
- Without a database the public site shows its built-in content.

---

## Technology Stack

- **Framework**: Next.js 16.5 (App Router, Turbopack)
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
# Optional. Turns on writing help (Claude, billed to your Anthropic account, 40 requests an hour at most)
ANTHROPIC_API_KEY=""
```

`CMS_JWT_SECRET` signs admin sessions and must be at least 32 characters. There is no default: without it the public site works as usual and admin sign-in is switched off. Changing it signs everyone out.

### 3. Create the first admin

```bash
npm run admin:create
```

Tables are created on first use. For a PostgreSQL server on your own computer, run `npm run db:local` in another window first.

### 4. Run Development Server

```bash
npm run dev
```

- Public Portfolio: [http://localhost:3000](http://localhost:3000)
- Administrative Panel: [http://localhost:3000/admin](http://localhost:3000/admin)

---

## Administrative Access

- **Login URL**: `/admin/login`
- **First admin user**: `npm run admin:create`. There is no default account. Add others under Who can sign in.
- **Change a password**: under Password in the panel, or `npm run admin:password`. Accounts from the previous version still work, so set a new password for each before the first sign-in.
- **If the database is down**, visitors keep seeing the last published page.
- **Too many attempts**: ten tries from one address in 15 minutes pauses sign-in for that address.

---

## Verification & Automated Testing

Walk through the whole panel in a browser (needs an empty local database, `npm run db:local`, `npm run build` and `npm start`):

```bash
npm run test:e2e
```

Run the unit tests (Node 22.18 or newer), linting checks and production build:

```bash
npm test
npm run lint
npm run build
```

---

## Documentation

How the panel works and where its code is: [CMS_DOCUMENTATION.md](./CMS_DOCUMENTATION.md).
