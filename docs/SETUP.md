# TaxPeCharcha Local Setup Guide

## 1. Prerequisites
- Node.js 20+ and npm
- A Firebase project with:
  - **Authentication** enabled (Email/Password + Google provider)
  - **Cloud Firestore** database created
  - **Firebase Storage** bucket enabled (optional; external HTTPS URLs are also accepted)
- Optional integrations:
  - **OpenAI / Gemini API key** for the server-side AI Tax Assistant (`/api/public/ai`)
  - **Resend API key** for transactional newsletter verification emails (`/api/public/newsletter`)

## 2. Environment Variables
Copy `.env.example` to `.env.local` and populate all values:

```bash
cp .env.example .env.local
```

Important notes:
- Keep `FIREBASE_CLIENT_EMAIL` and `FIREBASE_PRIVATE_KEY` **server-only** (never prefix with `NEXT_PUBLIC_`).
- Escape newlines in `FIREBASE_PRIVATE_KEY` as `\n` inside `.env.local` if wrapping in quotes.
- Set `ADMIN_BOOTSTRAP_SECRET` so first-time Super Admin creation on `/admin/setup` requires a secret key.

## 3. Install & Start Local Server

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## 4. First-Time Super Admin Bootstrap & Seed
1. Navigate to `http://localhost:3000/admin/setup`.
2. Enter your Admin display name, email, password, and `ADMIN_BOOTSTRAP_SECRET`.
3. Submitting `/admin/setup` creates the `super_admin` user in Firebase Auth + Firestore (`users`) and idempotently seeds:
   - Default Categories: `Income Tax`, `GST`, `General`
   - Default `appSettings` (navigation links, homepage section order, footer)
   - Default versioned `taxRules` (`FY 2025-26` and `FY 2024-25`)
   - Sample `faqs` and `taxCalendar` items
4. Sign in at `http://localhost:3000/admin/login` to begin publishing articles and managing sections.
