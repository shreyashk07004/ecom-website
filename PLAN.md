# Kesar & Co. build plan

Source brief: `Kesar_and_Co_demo_prompt.md`. Design reference: `DESIGN.md` (stripe.com design language), followed strictly: its colour tokens, type scale, radii, elevation and component patterns. Sohne is licensed, so Inter at weight 300/400 with `ss01` loads as the substitute DESIGN.md names.

## Stages

1. **Scaffold** ✅ Next.js 15, TypeScript, Tailwind v4, shadcn/ui (Base UI), Prisma, zod, jose, recharts, Vitest
2. **Data** ✅ Prisma schema (users, addresses, catalog, variants, hampers, zones, orders and history, coupons, reviews, wishlist, cart, enquiries, settings), plus seed data: 40 products, 86 SKUs, 5 hampers, 28 orders, 43 reviews
3. **Core lib** ✅ Pricing, shipping, coupons, orders (transactional stock), payments (Mock + Razorpay), OTP auth with rate limiting, and tests for the pricing rules
4. **Art** ✅ Generated SVG packs, bowls, hampers, category tiles, PWA icons and the OG image
5. **Storefront** ✅ Home, shop and category (URL filters), search suggestions, product page (pincode check, frequently bought together, reviews), hampers, corporate, cart drawer and page, OTP login, 5-step checkout, mock payment, success page, account pages, tracking, static pages, 404
6. **Cart and wishlist** ✅ localStorage, merged into the database on login, live server quotes
7. **Admin** ✅ Dashboard, orders (status flow, bulk actions, WhatsApp notify), products CRUD with uploads, inventory inline edit and CSV, hampers, packing and printing, customers, reviews moderation, coupons, enquiries, settings (zones, fees, store toggle), reports with CSV
8. **SEO and PWA** ✅ Metadata, OG, JSON-LD (Product, Review, FAQ, Breadcrumb), sitemap, robots, manifest, service worker, offline page
9. **Docs and verification** ✅ README with demo script, `.env.example`, build, lint, tests, and browser walkthrough of the acceptance checklist
