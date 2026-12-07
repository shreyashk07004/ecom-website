# Prompt for Claude Code: "Kesar & Co." dry fruits, spices & snacks e-commerce demo

Copy everything below the line into Claude Code, run from an empty folder.

---

You are building a fully working **demo e-commerce web app** for an imaginary brand that sells premium dry fruits, homemade spices and traditional snacks online across India. A web agency will show this demo to prospective clients as an example of the online stores it builds. It must look polished, work end to end with no broken links or dead buttons, and run locally with zero paid accounts or external setup.

Work in stages. First write a short plan (`PLAN.md`) covering the folder structure, data model and pages. Then build feature by feature and run the app after each stage to make sure it still works. Don't stop until every item in "Acceptance checklist" at the bottom passes.

## 1. The imaginary brand

- **Name:** Kesar & Co.
- **Tagline:** "Pure dry fruits, hand-ground masalas & homemade snacks, delivered across India"
- **Story:** A family business started in 1998 in the imaginary town of "Suvarnapur". Spices are sun-dried and stone-ground in small batches, snacks are made fresh to order in our home kitchen, and dry fruits are sourced directly from growers. No preservatives, no colours.
- **Contact:** phone +91 90000 00000, WhatsApp the same, email hello@kesarandco.example, address "12 Market Road, Suvarnapur 400001" (imaginary)
- **Look and feel:** premium but warm. Primary colour is deep saffron-maroon (#8B1E1E), accent is saffron gold (#E0A526), and backgrounds are cream (#FFF8EE). Use rounded cards, soft shadows, subtle paisley or line-pattern accents and generous spacing. Use Playfair Display for headings and Inter for body text. Design mobile-first, since most customers will order on their phone. Use real copy everywhere, never "lorem ipsum".
- Show a small dismissible banner at the top: "Demo store by LocalLeap Digital: no real orders or payments".

## 2. Tech stack (use exactly this)

- **Next.js 15** (App Router) + **TypeScript** + **Tailwind CSS** + **shadcn/ui** components + **lucide-react** icons
- **Prisma ORM** with **SQLite** for the demo (`file:./dev.db`). Keep the schema compatible with PostgreSQL so it can later switch to Neon or Supabase by changing only `DATABASE_URL` and the provider.
- **Auth:** a phone number + OTP flow with signed JWTs in httpOnly cookies (use `jose`). In demo mode, don't send a real SMS: the OTP is always `123456`, and the login screen shows a hint saying so. Guest checkout is also allowed: it asks only for phone + OTP at the end.
- **Payments:** a `PaymentProvider` interface with two implementations:
  - `MockPaymentProvider` is the default. It shows a realistic payment screen with UPI, Card and Netbanking tabs plus "Pay ₹X" / "Simulate failure" buttons.
  - `RazorpayProvider` is used automatically when the `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` env variables exist (test mode, with server-side signature verification).
- **Cash on Delivery** is available with a ₹40 COD fee, up to ₹3,000 order value.
- **Validation:** zod for every form and API input. **State:** cart and wishlist in a React context persisted to localStorage, synced to the database when logged in.
- **PWA:** web manifest, app icons (generate simple SVG/PNG icons) and a service worker so the site can be installed on a phone ("Add to Home Screen" prompt).
- No paid services and no external image hotlinking. **Product images:** create clean, consistent flat-style SVG illustrations for each product in `/public/products/` (jars, pouches and boxes with brand colours and the product name on the label). All products must look consistent, like one brand's packaging.

## 3. Data model (Prisma)

- `User`: id, phone (unique), name, email?, role (CUSTOMER | ADMIN), createdAt
- `Address`: id, userId, name, phone, line1, line2, landmark, city, state, pincode, isDefault
- `Category`: id, name, slug, image, description, sortOrder
- `Product`: id, name, slug, shortDescription, description, ingredients, shelfLife, storageTips, categoryId, images (JSON), tags (e.g. "bestseller", "new", "spicy", "jain", "no-onion-garlic"), isFeatured, isActive, avgRating, reviewCount, createdAt, updatedAt
- `ProductVariant`: id, productId, label ("100 g", "250 g", "500 g", "1 kg"), sku, price, mrp, stockQty, weightGrams
- `Hamper` (gift boxes): id, name, slug, description, price, mrp, image, items (relation to variants with quantity), isActive
- `ShippingZone`: id, name (Local / Maharashtra / Rest of India), pincodePrefixes, standardFee, expressFee, standardDays, expressDays
- `Order`: id, orderNumber (KC-1001 …), userId, addressSnapshot (JSON), items (OrderItem), subtotal, shippingFee, codFee, discount, giftWrapFee, total, shippingMethod (STANDARD | EXPRESS), paymentMethod (UPI | CARD | NETBANKING | COD), paymentStatus (PENDING | PAID | FAILED | REFUNDED), status (PLACED | CONFIRMED | PACKED | SHIPPED | OUT_FOR_DELIVERY | DELIVERED | CANCELLED | RETURNED), courierName, trackingNumber, isGift, giftMessage, notes, createdAt
- `OrderItem`: id, orderId, variantId?, hamperId?, nameSnapshot, variantLabel, qty, unitPrice, lineTotal
- `OrderStatusHistory`: id, orderId, status, note, createdAt
- `Coupon`: code, type (FLAT | PERCENT | FREE_SHIPPING), value, minOrder, maxDiscount, validTill, isActive, usageLimit, firstOrderOnly
- `Review`: id, userId, productId, rating, title, comment, isApproved, createdAt
- `Wishlist`: userId, productId
- `Enquiry`: id, type (CONTACT | BULK_CORPORATE), name, phone, email, message, createdAt
- `Settings` (single row): freeShippingAbove, codFee, codMaxOrder, giftWrapFee, storeOpen (bool), announcement text

## 4. Seed data (`prisma/seed.ts`)

- **Categories:** Dry Fruits & Nuts, Masalas & Spice Blends, Traditional Snacks (namkeen), Sweets & Laddoos, Pickles & Chutneys, Gift Hampers
- **About 40 products**, each with 2–4 weight variants and realistic Indian prices in ₹. For example:
  - California almonds: 250 g ₹299 / 500 g ₹579 / 1 kg ₹1,099
  - W240 cashews, Iranian pistachios, Kashmiri walnuts, Afghani black raisins, Medjool dates
  - Goda masala, garam masala, Kashmiri chilli powder, kanda-lasun masala, sambar masala, chaat masala
  - Bhakarwadi, chakli, shankarpali, poha chivda, banana chips
  - Dink laddoo, besan laddoo, chikki
  - Mango pickle, lemon pickle, garlic chutney

  Mark 3 variants out of stock, 3 variants with low stock (under 5), 8 products as bestsellers and 4 as new.
- **5 hampers:** "Diwali Delight Box" ₹1,499, "Healthy Nuts Hamper" ₹999, "Spice Starter Kit" ₹699, "Corporate Gift Box" ₹2,499, "Festive Sweets Tray" ₹899
- **Shipping zones:**
  - Local: standard ₹30, 1–2 days
  - Maharashtra: standard ₹60 (2–4 days) or express ₹120
  - Rest of India: standard ₹90 (4–7 days) or express ₹180
  - Free standard shipping above ₹999
- **Coupons:** `WELCOME10` (10% off first order, max ₹150), `FESTIVE200` (₹200 off above ₹1,499), `FREESHIP` (free shipping above ₹499)
- **Users:** one admin (phone 9999999999) and one demo customer (phone 8888888888) with 2 addresses. Also create about 25 orders from 10 seeded customers over the last 30 days in all statuses, so the admin dashboard, charts and reports have data.
- About 40 approved reviews and 3 pending reviews (for moderation)
- Add `npm run db:reset` to wipe and re-seed everything, which is useful before each client demo

## 5. Customer-facing pages

1. **Home (`/`)**
   - Hero carousel (festive offer, bestsellers, hampers) and an announcement bar ("Free shipping above ₹999 🚚")
   - Category tiles, a "Bestsellers" carousel, a "New arrivals" row, a gift hampers section, the brand story strip with "Since 1998", and "Why Kesar & Co." badges (Small batches, No preservatives, Pan-India delivery, Secure payments)
   - Customer reviews slider, a corporate gifting call-to-action, an Instagram-style image grid (static), a FAQ accordion, newsletter signup and a footer with contact, policies, WhatsApp and social links
2. **Shop (`/shop`, `/category/[slug]`)**
   - Search with instant suggestions and recent searches; filter by category, price range, tags (Jain, spicy, sugar-free), in stock and rating
   - Sort by popularity, price, newest or rating; URL-synced filters and pagination or "Load more"
   - Product cards show the image, name, rating stars, a variant selector that updates the price live, an MRP strike-through with a "% off" badge, a wishlist heart and an "Add to cart" button that turns into a − qty + stepper. Out-of-stock variants are disabled with a "Notify me" button.
3. **Product detail (`/product/[slug]`)**
   - Image gallery with zoom, variant pills, quantity, "Add to cart" and "Buy now"
   - A pincode delivery checker that shows the estimated delivery date and whether COD is available
   - Tabs for description, ingredients, shelf life and storage
   - Reviews with a rating breakdown bar chart and a review form (only for customers who bought the product)
   - "Frequently bought together" (adds all to the cart with a small combo discount), "You may also like" and a share button (WhatsApp / copy link)
4. **Gift hampers (`/hampers`, `/hampers/[slug]`)**: what's inside, an optional gift wrap (+₹49) and gift message, and savings compared with buying the items separately
5. **Corporate gifting (`/corporate`)**: benefits, sample hampers and a bulk enquiry form that saves to the database
6. **Cart (as a slide-over drawer and as `/cart`)**
   - Items with steppers, remove and "Move to wishlist"
   - A coupon field with clear success and error messages, plus "Available offers" with apply buttons
   - A bill breakdown (subtotal, shipping or "FREE", COD fee, gift wrap, discount, total) and a "Add ₹X more for free shipping" progress bar
7. **Login (`/login`)**: enter phone → enter OTP (6 boxes, auto-advance, resend timer) → ask for a name if the user is new. Redirect back to where the user came from.
8. **Checkout (`/checkout`)**, as a stepper:
   1. Address: pick a saved address or add a new one, with pincode auto-detecting the city, state and shipping zone
   2. Shipping: Standard or Express, each showing its fee and estimated date
   3. Gift options: "This is a gift" + message
   4. Payment: UPI / Card / Netbanking / COD (COD is hidden above the limit)
   5. Review and place the order

   Then show the payment screen (mock or Razorpay) → an order success page with an animation, the order number, the estimated delivery date and a "Share on WhatsApp" button that opens `wa.me` with a pre-filled order summary.
9. **My account (`/account`)**
   - Profile, addresses (add, edit, delete, set default), wishlist and my reviews
   - Orders list, and order detail with a visual status timeline, courier + tracking number and a "Track shipment" link (to a mock tracking page)
   - Order detail actions: "Reorder" (adds everything back to the cart at current prices), "Download invoice" (printable HTML/PDF invoice page with the brand logo), "Cancel" (only before PACKED) and "Request return" (within 7 days of delivery, with a reason)
10. **Static pages:** About us (brand story with a timeline), Contact (form + WhatsApp + embedded map placeholder), FAQ, Shipping policy, Refund and returns policy, Privacy policy, Terms (short but realistic)
11. **Floating WhatsApp button** on every page, a **cookie-free** recently-viewed products strip (localStorage) and a **404 page** in the brand style

## 6. Admin panel (`/admin`, ADMIN role only)

Use a sidebar layout that collapses into a bottom nav on mobile, because the owner will use it on their phone.

1. **Dashboard**
   - Today's orders and revenue today / this week / this month, average order value, pending orders, conversion of carts to orders (estimated)
   - A 30-day revenue chart (recharts), top 5 products, sales by category (donut chart) and low-stock alerts
2. **Products**
   - List with search, filters and bulk actions (activate / deactivate)
   - Create and edit with all fields, multiple variants, image upload (store in `/public/uploads` for the demo) and tags; delete with confirmation
3. **Inventory**: one compact table of all variants with inline editable price, MRP and stock, a "Save all" button, low-stock highlighting and export to CSV
4. **Hampers**: create and edit hampers, picking variants and quantities
5. **Orders**
   - Filter by date, status and payment method; order detail
   - Buttons to move the status forward, with a note. Each status change is saved to the history, and the "Shipped" step asks for the courier and tracking number.
   - A "Notify customer on WhatsApp" button for each status change that opens `wa.me` with a pre-written message; cancel, return and refund marking
6. **Packing & shipping**: select multiple orders to get a printable packing slip and a printable shipping label (address, order number, COD amount, barcode-style order number) for each, plus a combined pick list (total quantity per variant)
7. **Customers**: list with order count, total spent and last order date; detail page with order history and addresses
8. **Reviews**: approve, hide and delete
9. **Coupons**: CRUD with usage counts
10. **Enquiries**: contact and corporate enquiries, with a "mark as handled" option
11. **Settings**: shipping zones and fees, free-shipping threshold, COD fee and limit, gift wrap fee, a "Store open" toggle (when closed, the storefront shows a banner and checkout is disabled) and the announcement bar text
12. **Reports**: sales by day, by category and by product for a date range, with export to CSV

## 7. Business rules to enforce on the server (never trust the client)

- Recalculate all prices, discounts, shipping and totals on the server from the database when the order is placed.
- Check stock when the order is placed and decrease it in a transaction. Restore stock if the order is cancelled or returned.
- Coupons: validate the expiry date, minimum order, usage limit and first-order-only rule. Only one coupon per order.
- Shipping: decide the zone from the pincode; express only where the zone offers it; free standard shipping above the threshold.
- COD: only up to the limit, and add the COD fee.
- Reviews: only from customers who bought the product, and new reviews start as unapproved.
- Reject orders while the store is closed.
- Protect every `/admin` page and admin API with a role check in middleware and on the server as well.
- Rate-limit OTP requests (simple in-memory limiter for the demo).

## 8. Quality requirements

- Fully responsive. Test at 375 px, 768 px and 1280 px. On mobile, show a sticky bottom bar with "View cart (₹X)" and sticky "Add to cart" on product pages.
- Loading skeletons, empty states (empty cart, empty wishlist, no orders, no search results), toast notifications (sonner) and friendly error messages
- Accessibility: labels on every input, alt text, focus styles, enough colour contrast
- SEO: metadata per page, Open Graph tags, `sitemap.xml`, `robots.txt`, Product + Review JSON-LD on product pages, and breadcrumbs
- Performance: next/image, server components where possible, Lighthouse mobile score of 90+ as the target
- Clean code: `/app`, `/components`, `/lib` (db, auth, pricing, shipping, payments), `/prisma`, and shared types. No `any`, no console errors, no TypeScript errors, and `npm run lint` passes.
- Write unit tests (Vitest) for the pricing, shipping, COD and coupon logic.

## 9. Deliverables

- `README.md` with:
  - Setup (`npm install`, `npx prisma migrate dev`, `npm run db:seed`, `npm run dev`)
  - Demo logins (admin 9999999999, customer 8888888888, OTP 123456)
  - Coupon codes
  - How to enable Razorpay test keys
  - How to switch to PostgreSQL (Neon or Supabase) and deploy on Vercel
  - A **5-minute demo script**: a step-by-step walkthrough for showing a client the customer flow and then the admin flow
- `.env.example` with every variable documented
- Must run with no `.env` changes other than copying `.env.example`.

## Acceptance checklist (verify each one yourself before finishing)

- [ ] `npm run build` succeeds with no errors; `npm run lint` and the tests pass.
- [ ] A new user can search "cashew", pick the 500 g variant, add a hamper with gift wrap, apply `FESTIVE200`, check out to an out-of-state pincode with Express shipping, pay with the mock UPI, and see the success page and the order in their account.
- [ ] A COD order works and adds the COD fee; COD is hidden above the limit; a failed mock payment leaves the order unpaid and offers a retry.
- [ ] Reorder, cancel, return request and invoice download work.
- [ ] The admin can edit a price in Inventory and the storefront shows the new price immediately.
- [ ] The admin can move an order to Shipped with a tracking number and through to Delivered; the customer's timeline updates.
- [ ] Packing slips, shipping labels and the pick list print correctly for the selected orders.
- [ ] Review moderation works (pending reviews aren't shown until approved).
- [ ] The "Store open" toggle off blocks checkout and shows a banner.
- [ ] A non-admin user gets redirected away from `/admin`.
- [ ] The site installs as a PWA on mobile Chrome.
- [ ] No dead links or buttons anywhere; every page looks good at 375 px.

When finished, give me a short summary of what was built, anything you couldn't complete, and the exact commands to run it.
