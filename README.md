# 🥥 Coconut — Food4Code

A canteen ordering app, first started for the Hacksagon hackathon (Web Development track) and finished a year later.

- **Customers** order from the campus canteen or from partner restaurants on Coconut: browse menus with photos, search, filter by category or veg, add dishes to a bag (one restaurant per bag), then **pay online with Razorpay** (UPI, cards) or **at the counter**, and watch the order update live.
- **Menus are live**: when the kitchen marks a dish sold out or changes a price, open menus and bags update instantly.
- **Nearby** finds real restaurants, cafés and bakeries around you (OpenStreetMap). Each has a clearly-labelled *sample* menu of typical dishes, since we don't have their real menus, plus suggestions for similar Coconut kitchens you can actually order from.
- **Kitchen staff (admins)** see new orders on a live board (filter by restaurant, paid vs collect-at-counter), move them through *New → Preparing → Ready → Picked up*, and manage every restaurant's menu.
- Built for patchy connections: skeleton placeholders, a top progress bar, photo fade-ins, offline / slow-connection banners and a lighter "lite mode" on 2G or Data Saver.

The five partner restaurants (Malabar Spice House, Tandoor Trail, Wok & Roll, Crust & Crumb Bakery, Burger Bay) are **made-up demo restaurants**, marked "Demo partner" in the app.

## Stack

- **Next.js 15** (App Router, JavaScript) + **Tailwind CSS**
- **Supabase**: Postgres, email/password auth, Realtime (live order status), Storage (dish photos)
- UI pieces from **[Aceternity UI](https://ui.aceternity.com)**: Background Gradient Animation, Typewriter Effect, Placeholders & Vanish Input (search), Expandable Card (dish details), Animated Modal (menu editor), Card Hover Effect, Stateful Button (place order). Animations use `motion`.

## How it's kept safe

- Every table has row-level security. Customers can only read their own orders; only admins can change the menu or order status.
- Orders are created by a Postgres function (`place_order`) that looks prices up in the menu table, so the browser can't set its own price or total.
- Customers can cancel only their own order, and only while it's still pending and unpaid.
- Online payments: the amount always comes from the database. Orders only reach the kitchen after the Razorpay signature is verified on the server (`/api/payments/razorpay/verify`), with a signed webhook as a backup if the customer closes the tab.
- New accounts are always plain users. Admin accounts are created server-side, only with the secret `ADMIN_INVITE_CODE`.

## Run it locally

Needs Node 20+ and Docker Desktop (for the local Supabase stack).

```bash
npm install
npx supabase start          # first run downloads the Supabase containers
npx supabase status         # shows the local API URL and keys
cp .env.example .env.local  # then paste the API URL, anon key and service_role key
npm run dev
```

Open http://localhost:3000. The menu is seeded from `supabase/seed.sql`. To make an admin, open `/admin/signup` and use the `ADMIN_INVITE_CODE` from `.env.local`.

`npx supabase db reset` wipes the local database and re-applies the migration and seed.

## Deploy (Supabase + Vercel, both free tiers)

### 1. Supabase project

1. Create a project at [supabase.com](https://supabase.com/dashboard).
2. Push the schema and starter menu from this folder:
   ```bash
   npx supabase login
   npx supabase link <your-project-ref>
   npx supabase db push --remote --include-seed
   ```
3. In **Authentication → URL Configuration**, set **Site URL** to your Vercel URL (after step 2 below), e.g. `https://coconut.vercel.app`.
4. Optional: in **Authentication → Sign In / Providers → Email**, turn off **Confirm email** if you want sign-ups to log in immediately. With it on, users get a confirmation email first, and the sign-up page tells them so.

### 2. Vercel

1. Import the GitHub repo at [vercel.com/new](https://vercel.com/new). The framework (Next.js) is detected automatically.
2. Add these environment variables (from Supabase **Project Settings → API**):

   | Name | Value |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | Project URL |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `anon` / publishable key |
   | `SUPABASE_SERVICE_ROLE_KEY` | `service_role` / secret key (server only) |
   | `ADMIN_INVITE_CODE` | A long random string you share only with kitchen staff |

3. Deploy, then visit `/admin/signup` once to create the first kitchen account.

### 3. Payments

**No Razorpay account yet?** Set `DEMO_PAYMENTS=1` in Vercel. Customers then get a **"Pay now (demo)"** option that plays the full payment flow (UPI/card/netbanking screen, processing, success, or a simulated decline) without any real gateway. It's labelled "Demo mode, no real money" everywhere, never asks for real card or UPI details, and the kitchen sees **DEMO PAID**. Demo mode switches itself off once Razorpay keys are set.

**Real payments with Razorpay** (needs a PAN for signup). Without keys and without demo mode, the app simply offers pay-at-counter.

1. Sign up at [razorpay.com](https://razorpay.com) and switch the dashboard to **Test Mode** (no KYC needed for test payments).
2. **Account & Settings → API Keys → Generate Test Key.** Add to Vercel: `RAZORPAY_KEY_ID` (`rzp_test_…`) and `RAZORPAY_KEY_SECRET`.
3. **Webhooks → Add new webhook:** URL `https://<your-site>/api/payments/razorpay/webhook`, event `payment.captured`, and a secret of your choice. Add that secret to Vercel as `RAZORPAY_WEBHOOK_SECRET`.
4. Redeploy. Test with Razorpay's [test UPI IDs and cards](https://razorpay.com/docs/payments/payments/test-card-upi-details/). No real money moves in Test Mode.

Live payments need Razorpay's KYC and live keys; the code doesn't change.

## Project layout

```
src/app/                 pages (menu, cart, orders, login/signup, admin)
src/app/auth/actions.js  server actions: login, signup, admin signup, logout
src/components/          UI (menu, cart, orders, admin, Aceternity ui/)
src/lib/supabase/        browser + server Supabase clients
src/middleware.js        keeps the auth session fresh, guards signed-in pages
supabase/migrations/     database schema, RLS policies, place_order()
supabase/seed.sql        starter menu
```

Team Food4Code.
