# Kesar & Co. — demo e-commerce store

A complete, working demo shop for a family food business (dry fruits, hand-ground masalas, traditional snacks, sweets, pickles and gift hampers), built as an agency pitch by **LocalLeap Digital**. Data lives in PostgreSQL (Neon) and admin uploads in Vercel Blob. No real payments, SMS or couriers are involved.

**Stack:** Next.js 15 (App Router) · TypeScript · Tailwind CSS v4 · shadcn/ui (Base UI) · lucide · Prisma + PostgreSQL (Neon) · Vercel Blob · zod · jose (JWT cookies) · recharts · sonner · Vitest
**Design:** Allbirds-style system from `DESIGN.md` (cream canvas, floating white header, large serif display type, rounded media panels, pill buttons), followed strictly with its neutral tokens: canvas `#ECE9E2`, black `#000000` actions, muted ink `#575757`. No maroon, saffron or skin tones.

**Photos:** Product, hamper and category images are placeholder photos from Wikimedia Commons (`public/products/*.jpg`, `public/categories/*.jpg`), credited at `/photo-credits`. To swap in AI-generated or real photography, use the prompts and filenames in `docs/ai-image-prompts.md`.

---

## Quick start

```bash
npm install          # also runs `prisma generate`
cp .env.example .env # then paste your Neon connection strings
npm run setup        # create the tables and seed demo data
npm run dev          # http://localhost:3000
```

Reset the demo at any time with `npm run db:reset` (drops, migrates and re-seeds).

| Script | What it does |
| --- | --- |
| `npm run dev` / `build` / `start` | Next.js dev server / production build / serve build |
| `npm run lint` · `npm run typecheck` · `npm test` | ESLint · `tsc --noEmit` · Vitest (pricing, shipping, COD, coupons) |
| `npm run db:reset` | Fresh database with seed data |
| `npm run art` | Regenerate the legacy SVG art (no longer used by the catalogue) and PWA icons |

## Demo logins

OTP is always **`123456`** (shown on the login screen in demo mode).

| Role | Phone | Notes |
| --- | --- | --- |
| Admin | `9999999999` | Meera Kulkarni, full admin panel at `/admin` |
| Customer | `8888888888` | Priya Sharma, 2 saved addresses, 3 past orders, wishlist |
| New customer | any `[6-9]XXXXXXXXX` | Asked for a name on first login |

## Coupons

| Code | Offer |
| --- | --- |
| `WELCOME10` | 10% off the first order (max ₹150) |
| `FESTIVE200` | ₹200 off orders above ₹1,499 |
| `FREESHIP` | Free standard shipping above ₹499 |
| `MONSOON15` | Expired, to show the error state |

## Business rules (all enforced on the server)

- Prices are integers in rupees. The client never calculates totals: `/api/cart/quote` and `placeOrder` both run `lib/pricing.ts`.
- Free standard shipping from ₹999. Express is always charged and only offered where the zone has an express fee (Maharashtra ₹120, Rest of India ₹180; not the Local zone).
- Zones match on the longest pincode prefix: `400` local, `40–44` Maharashtra, `*` rest of India.
- COD costs ₹40 and is allowed up to ₹3,000. Gift wrap costs ₹49.
- "Frequently bought together" combos get 5% off.
- One coupon per order, with min order, expiry, usage limit and first-order checks.
- Stock is decremented atomically when an order is placed (hampers decrement their contents). Stock is restored on cancel or return.
- Customers can cancel before the order is packed, and request a return within 7 days of delivery.
- When the store toggle is off, customers can browse but checkout is blocked, both in the UI and on the server.

## Payments

`lib/payments` defines a `PaymentProvider` interface:

- **MockPaymentProvider** (default): UPI / Card / Netbanking tabs with **Pay ₹X** and **Simulate failure**. A failed payment leaves the order pending with a retry option.
- **RazorpayProvider**: used automatically when `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` are set to **test** keys. Orders are created through the Razorpay API, checkout.js opens, and the signature is verified with HMAC on the server.

## Deploying to Vercel

1. Push the project to GitHub and import it in Vercel.
2. In the Vercel project, open **Storage** and connect a **Neon** database (sets `DATABASE_URL` and `DATABASE_URL_UNPOOLED`) and a **Blob** store (sets `BLOB_READ_WRITE_TOKEN`).
3. Add `JWT_SECRET` (a long random string: `openssl rand -base64 32`), `NEXT_PUBLIC_SITE_URL` (your Vercel URL) and `DEMO_MODE=true`.
4. Deploy. The `vercel-build` script runs `prisma migrate deploy` before `next build`, so tables are created automatically.
5. Seed the demo data once from your computer, with the same Neon strings in `.env`: `npx prisma db seed`. Run `npm run db:reset` to wipe and re-seed after a client demo.

For a real launch, also replace `lib/otp.ts` with an SMS provider (MSG91, Twilio), set `DEMO_MODE=false`, and move rate limiting to Redis (it is in-memory per server instance).

---

## 5-minute demo script

1. **Home (0:30)**
   - Show the hero carousel, "Bestsellers", "New arrivals", "Shop by category", reviews and the FAQ.
   - Point out the floating WhatsApp button and the demo banner.
2. **Shop (0:30)**
   - Search "cashew" and point out the instant suggestions.
   - Filter by *Jain* and sort by *Price: low to high*. The URL updates, so the view is shareable.
3. **Product (0:45)**
   - Open **W240 Cashews**. Switch pack sizes and the price updates.
   - Check pincode `411030`: it shows the delivery date and COD availability.
   - Show "Frequently bought together" with 5% off, then **Add to cart**.
4. **Hamper (0:20)**
   - Go to *Gift hampers*, open the **Diwali Delight Box**, tick gift wrap and add it to the cart.
5. **Checkout (1:00)**
   - In the cart drawer, apply **FESTIVE200**.
   - Log in with `8888888888` / `123456` and pick the saved Pune address.
   - Choose **Express**, mark it as a gift, pay with **UPI**, then click **Simulate failure**.
   - Retry with **Pay**. The success page plays its animation and offers a WhatsApp share.
6. **Account (0:30)**
   - Open *Orders*: show the timeline, invoice download (print to PDF) and **Reorder**.
7. **Admin (1:30)**
   - Log out, then log in with `9999999999`.
   - **Dashboard:** revenue chart, top products, category split, low-stock alerts.
   - **Orders:** open the new order. Mark it *Packed*, then *Shipped* (the courier and tracking number are filled in), then *Delivered*. Tap **Notify on WhatsApp**.
   - **Packing & print:** select orders, then print the pick list, packing slips (gift orders hide prices) and 4×6 barcode labels.
   - **Inventory:** change a price inline, **Save all**, and show the change live on the store.
   - **Reviews:** approve a pending review and show that the product rating updates.
   - **Settings:** flip the store to *Closed*, show the storefront banner and blocked checkout, then flip it back.

## Acceptance checklist (verified)

- [x] `npm run build`, `npm run lint`, `npm test` pass
- [x] Cashews + hamper + FESTIVE200 + express + mock UPI → order placed and paid
- [x] COD order (₹40 fee, blocked above ₹3,000)
- [x] Failed payment → retry → paid
- [x] Reorder, cancel, return request, invoice
- [x] Admin inventory price edit shows on the storefront immediately
- [x] Order status flow through to Delivered (tracking required for Shipped)
- [x] Packing slips, labels and pick list print views
- [x] Review moderation recomputes ratings
- [x] Store-closed toggle (banner + server-side block)
- [x] Non-admins are redirected away from `/admin`; `/api/admin/*` returns 403
- [x] PWA manifest, service worker, offline page and install prompt
- [x] Layout checked at 375 px with no horizontal overflow

## Project layout

```
app/(store)/      storefront pages (home, shop, product, hampers, cart, checkout, pay, account, static pages)
app/(print)/      invoice, packing slips, labels, pick list
app/admin/        admin panel
app/api/          route handlers (auth, cart, orders, payments, exports …)
components/       ui (shadcn) · site · shop · product · cart · checkout · account · admin · print
lib/              pricing, shipping, coupons, orders, payments, auth/session, validation (zod), server actions
prisma/           schema, migrations, catalog data, seed
scripts/          SVG art generator
tests/            Vitest unit tests
```
