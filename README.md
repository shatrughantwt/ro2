# Shape Squad — Next.js + Supabase

The Shape Squad gym site, blog and store rebuilt as a Next.js App Router app with Supabase for
content, orders and enquiries. The original static site is kept in [`legacy/`](./legacy) as a
reference.

## What's inside

| Route | What it does |
| --- | --- |
| `/` | Gym landing page: programs, schedule, membership, contact form |
| `/blog` | Searchable, filterable blog index with pagination |
| `/blog/[slug]` | Article page with table of contents, related posts and JSON-LD |
| `/store` | Storefront: hero slider, category strip, audience filters and catalog |
| `/store/[slug]` | Product detail with size/quantity and add-ons |
| `/store/checkout` | Cash-on-delivery / store-pickup order request |
| `/login` | Supabase email + password login for admins |
| `/admin` | Blog admin dashboard (posts and message counts) |
| `/admin/new`, `/admin/edit/[id]` | Create and edit posts |
| `/admin/messages` | View and update contact enquiries |
| `/store/admin` | Separate store dashboard (products and order counts) |
| `/store/admin/products` | Add, edit, hide and delete store products |
| `/store/admin/orders` | View and update store order statuses |

The contact form and checkout write to Supabase through `POST /api/contact` and `POST /api/orders`.
Order prices and totals are recalculated on the server from the `products` table; the browser is
never trusted for prices.

## Requirements

- Node.js 20+
- Docker (for the local Supabase stack)
- Supabase CLI (installed as a dev dependency, use `npx supabase ...`)

## Local setup

```bash
npm install
npm run db:start     # starts Supabase on the ports in supabase/config.jsonc
npm run db:env       # writes .env.local and creates the admin account
npm run dev
```

`npm run db:env` creates this local admin account:

```
Email:    admin@shapesquad.in
Password: shapesquad123
```

Override it with `ADMIN_EMAIL` / `ADMIN_PASSWORD` when running the script. The script is safe to run
again; it reuses an existing user.

Local services:

- App: http://localhost:3000
- Supabase API: http://127.0.0.1:54331
- Supabase Studio: http://localhost:54333
- Mailpit: http://localhost:54334

These ports are deliberately non-standard so this project can run next to another Supabase stack.
Change them in `supabase/config.jsonc` if needed.

### Database changes

Schema changes are versioned in `supabase/migrations/` (including the blog rich-text and image
storage migration). After creating a new migration, apply pending migrations without deleting
local data:

```bash
npx supabase migration up --local
```

`npm run db:reset` deletes and recreates the local database, then reapplies all migrations and the
seed. Use it only when you intentionally want to discard local database data:

```bash
npm run db:reset     # re-applies migrations and supabase/seed.sql
npm run db:env
```

Seed content is generated from the legacy site by `node scripts/generate-seed.mjs`, which writes
`lib/seed-data.ts` and `supabase/seed.sql`. The app also falls back to `lib/seed-data.ts` if
Supabase is not configured, so the pages render before the database is running.

## Hosting with Supabase

1. Create a Supabase project and link it: `npx supabase link --project-ref <ref>`.
2. Push the schema: `npx supabase db push`.
3. Add an admin user in the Supabase dashboard (Authentication → Users), then set
   `profiles.is_admin = true` for that user in the Table Editor.
4. Set these environment variables in your host (Vercel/Netlify/etc.):

```env
NEXT_PUBLIC_SUPABASE_URL=https://<project>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon key>
NEXT_PUBLIC_SITE_URL=https://your-domain.example
```

5. Deploy with `npm run build`.

Pages that read blog posts and products revalidate every 60 seconds. Admin pages and API routes are
always dynamic.

## Scripts

```bash
npm run dev         # development server
npm run build       # production build
npm start           # production server
npm run typecheck   # TypeScript check
npm run db:start    # start local Supabase
npm run db:stop     # stop local Supabase
npm run db:reset    # DESTRUCTIVE: reset local DB + seed
npm run db:env      # write .env.local and create/repair the local admin
```

## Data model

| Table | Purpose | Access |
| --- | --- | --- |
| `profiles` | One row per auth user, `is_admin` flag | own row + admins |
| `posts` | Blog articles (JSON sections/FAQs) | public when published, admins manage |
| `products` | Store catalog | public when active, admins manage |
| `orders` | COD/pickup order requests | insert-only public, admins read/update |
| `messages` | Contact form enquiries | insert-only public, admins read/update |

Row Level Security is enabled on every table. `public.is_admin()` is a security-definer helper used
by the policies.

## Notes

- The legacy static site in `legacy/` still works on its own and is not part of the Next build.
- Existing brand/contact details (phone, WhatsApp, AED membership pricing) were carried over from
  the original site. Update `lib/site.ts` and the membership section in `app/(home)/page.tsx` if
  those should change.
- There is no payment gateway. Checkout creates an order request; the team confirms by phone.
