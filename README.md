# OfferTrust — Transparent and Verified Recruitment Offer Portal

OfferTrust is a Next.js + Supabase platform designed to combat fraudulent recruitment offer letters and bring transparency and accountability to hiring.

---

## Architecture (Phase 1)

- **Framework:** Next.js 16 (App Router, TypeScript, Server Actions, Proxy)
- **Styling:** Tailwind CSS v4 + Lucide icons
- **Database & Auth:** Supabase PostgreSQL + Supabase Auth (`@supabase/ssr`)
- **Validation:** Zod (server-side schema validation on all actions)
- **Testing:** Vitest

### Security & Authorization Model

- **Row Level Security (RLS)** is configured for `profiles`, `offers`, and `audit_logs` in `supabase/migrations/0000_full_phase1_setup.sql`.
- **Role-based access:**
  - `candidate`: Can view/update only their own profile (excluding role) and submit/view only their own offers (`PENDING_VERIFICATION` on insert).
  - `hr`: Can view and review offers matching their `company_name` or `hr_email`, and view candidate profiles only for those matching offers.
  - `admin`: Can view and review all offers and audit logs. Self-registration as `admin` is blocked at both Zod validation and the PostgreSQL `handle_new_user()` trigger.
- **No service-role key** is used in client-side code or `NEXT_PUBLIC_*` environment variables.

---

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Open `.env.local` and fill in your Supabase credentials from **Project Settings → API**:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
   ```
3. Run the database migration in your Supabase SQL Editor:
   - Execute `supabase/migrations/0000_full_phase1_setup.sql`.
4. Start the development server:
   ```bash
   npm run dev
   ```

---

## Progress

- [x] **Phase 1 — Foundation & Core Verification Workflow**
  - Next.js TypeScript + Tailwind + ESLint foundation
  - Supabase SSR client/server integration and Next.js 16 `proxy.ts` session guard
  - Version-controlled SQL schema (`profiles`, `offers`, `audit_logs`) with RLS and triggers
  - Candidate & HR registration/login, profile management
  - HR application approval through admin-only Supabase RPCs
  - Candidate offer submission with unique Offer ID (`OT-YYYY-XXXX-XXXXXX`)
  - HR offer review (`VERIFIED` / `REJECTED`) with verification notes & audit logging
  - Unit tests for authorization boundaries, Zod schemas, and Offer ID generation
- [ ] **Phase 2 — Company Verification, Public Verifier & Expiry** (Pending approval)
- [ ] **Phase 3 — Private Document Storage & Optional AI Extraction**
- [ ] **Phase 4 — Fraud Reporting, Blacklisting & Hash-Linked Audit Chain**
- [ ] **Phase 5 — Consent-Gated Compensation Transparency Dashboard**

---

## Known Limitations (Phase 1)

- **HR company matching:** In Phase 1, HR visibility is scoped by matching `company_name` (case-insensitive) or `hr_email` before dedicated verified `companies` records are introduced in Phase 2.
- **Admin assignment:** `admin` accounts cannot be self-registered and must be promoted directly in the `profiles` table.
- **Live DB integration tests:** Current automated tests cover pure authorization logic, Zod validation, and ID generation; end-to-end tests against a live Supabase instance require configured `.env.local` credentials and the `0000_full_phase1_setup.sql` migration on a fresh database.
