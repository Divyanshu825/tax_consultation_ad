# TaxPeCharcha Production Deployment Guide

## 1. Deploy Firestore & Storage Rules + Indexes
Install Firebase CLI (`npm i -g firebase-tools`), log in, and deploy security rules and composite indexes:

```bash
firebase login
firebase use <your-firebase-project-id>
firebase deploy --only firestore:rules,firestore:indexes,storage
```

Security highlights implemented in `firestore.rules` and `storage.rules`:
- Public reads only on published articles, enabled categories, published notifications, published tax rules, and site settings.
- Private collections (`consultationLeads`, `newsletterSubscribers`, `auditLogs`, `analytics`, user `bookmarks`, `readingHistory`, `conversations`) strictly deny public/client-side cross-user writes and rely on verified server-side Admin SDK sessions (`HttpOnly` cookies).
- Role escalation from client SDK writes is blocked; role updates run exclusively via `/api/admin/users/[uid]` after server-side `admin`/`super_admin` verification.

## 2. Production Build & Hosting (Vercel / Cloud Run / Node)
Configure all environment variables from `.env.example` in your hosting dashboard:
- `NEXT_PUBLIC_SITE_URL` -> your production domain (`https://taxpecharcha.in`)
- `NEXT_PUBLIC_FIREBASE_*` -> Web SDK config
- `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`, `FIREBASE_STORAGE_BUCKET` -> Admin SDK credentials
- Optional `OPENAI_API_KEY` or `GEMINI_API_KEY`, plus `RESEND_API_KEY` and `RESEND_FROM_EMAIL`

Verify locally before deploying:

```bash
npm run lint
npx tsc --noEmit
npm run build
```

## 3. Post-Deploy Verification Checklist
- Visit `/admin/setup` (or `/admin/login` if already bootstrapped) and verify session cookie login works over HTTPS.
- Confirm `/sitemap.xml` and `/robots.txt` return HTTP 200.
- Publish an article from `/admin/blogs/new` and verify instant cache revalidation on `/` and `/blog`.
- Confirm `/calculators/income-tax` generates a PDF calculation report.
