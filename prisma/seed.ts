/* Seeds the Kesar & Co. demo database. Run with `npm run db:seed` or `npm run db:reset`. */
import { PrismaClient } from "@prisma/client";
import { CATEGORIES, HAMPERS, PRODUCTS } from "./catalog-data";

const db = new PrismaClient();

// Deterministic PRNG so every reset produces the same demo data.
let seed = 42;
const rand = () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};
const pick = <T,>(arr: T[]) => arr[Math.floor(rand() * arr.length)];
const daysAgo = (d: number, h = 10) => {
  const t = new Date();
  t.setDate(t.getDate() - d);
  t.setHours(h, Math.floor(rand() * 60), 0, 0);
  return t;
};
const hours = (d: Date, h: number) => new Date(d.getTime() + h * 3600_000);

const OUT_OF_STOCK: [string, string][] = [
  ["iranian-pistachios", "500 g"],
  ["anjeer-dried-figs", "250 g"],
  ["coconut-barfi", "500 g"],
];
const LOW_STOCK: [string, string, number][] = [
  ["kashmiri-walnuts", "250 g", 3],
  ["malvani-masala", "100 g", 4],
  ["green-chilli-thecha", "100 g", 2],
];

const CUSTOMERS = [
  { phone: "9820011001", name: "Ananya Deshpande", pincode: "411038", city: "Pune", state: "Maharashtra" },
  { phone: "9820011002", name: "Rohan Mehta", pincode: "400050", city: "Suvarnapur", state: "Maharashtra" },
  { phone: "9820011003", name: "Kavya Iyer", pincode: "560034", city: "Bengaluru", state: "Karnataka" },
  { phone: "9820011004", name: "Arjun Singh", pincode: "110017", city: "New Delhi", state: "Delhi" },
  { phone: "9820011005", name: "Sneha Patil", pincode: "416003", city: "Kolhapur", state: "Maharashtra" },
  { phone: "9820011006", name: "Vikram Rao", pincode: "500081", city: "Hyderabad", state: "Telangana" },
  { phone: "9820011007", name: "Neha Joshi", pincode: "400076", city: "Suvarnapur", state: "Maharashtra" },
  { phone: "9820011008", name: "Farhan Qureshi", pincode: "380015", city: "Ahmedabad", state: "Gujarat" },
  { phone: "9820011009", name: "Ishita Banerjee", pincode: "700019", city: "Kolkata", state: "West Bengal" },
  { phone: "9820011010", name: "Siddharth Nair", pincode: "682020", city: "Kochi", state: "Kerala" },
];

const STREETS = ["Shivaji Nagar", "MG Road", "Lake View Society", "Gandhi Chowk", "Sunrise Apartments", "Green Park", "Station Road", "Nehru Colony"];

const REVIEW_TEXT: [number, string, string][] = [
  [5, "Fresh and crunchy", "Absolutely fresh, you can tell it wasn't sitting in a warehouse. Packaging was neat and sturdy too."],
  [5, "Tastes like home", "Reminds me of what my aaji used to make. Ordering again for Diwali."],
  [5, "Premium quality", "Uniform size, no broken pieces and very clean. Worth every rupee."],
  [4, "Very good", "Great taste and quick delivery. Wish there was a bigger pack size."],
  [5, "Perfect masala", "The aroma when you open the jar is amazing. A little goes a long way."],
  [4, "Good value", "Quality is better than supermarket brands at a similar price."],
  [5, "Gifted to family", "Sent this to my parents in Pune and they loved it. Will gift again."],
  [5, "Authentic flavour", "Proper homemade taste, not oily at all. My kids finished the pack in two days!"],
  [4, "Nice, slightly spicy", "Lovely flavour, a bit spicier than I expected but very tasty."],
  [3, "Decent", "Taste is good but delivery took a day longer than promised."],
];

async function main() {
  console.log("Clearing old data…");
  await db.$transaction([
    db.orderStatusHistory.deleteMany(),
    db.orderItem.deleteMany(),
    db.order.deleteMany(),
    db.review.deleteMany(),
    db.wishlist.deleteMany(),
    db.cart.deleteMany(),
    db.hamperItem.deleteMany(),
    db.hamper.deleteMany(),
    db.productVariant.deleteMany(),
    db.product.deleteMany(),
    db.category.deleteMany(),
    db.address.deleteMany(),
    db.user.deleteMany(),
    db.coupon.deleteMany(),
    db.shippingZone.deleteMany(),
    db.enquiry.deleteMany(),
    db.stockNotification.deleteMany(),
    db.newsletterSubscriber.deleteMany(),
    db.settings.deleteMany(),
  ]);

  await db.settings.create({
    data: { id: 1, freeShippingAbove: 999, codFee: 40, codMaxOrder: 3000, giftWrapFee: 49, storeOpen: true, announcement: "Free shipping above ₹999 🚚" },
  });

  // Shipping zones
  const zones = {
    local: await db.shippingZone.create({
      data: { name: "Local (Suvarnapur)", pincodePrefixes: "400", standardFee: 30, expressFee: null, standardDays: "1-2", expressDays: null, sortOrder: 1 },
    }),
    mh: await db.shippingZone.create({
      data: { name: "Maharashtra", pincodePrefixes: "40,41,42,43,44", standardFee: 60, expressFee: 120, standardDays: "2-4", expressDays: "1-2", sortOrder: 2 },
    }),
    india: await db.shippingZone.create({
      data: { name: "Rest of India", pincodePrefixes: "*", standardFee: 90, expressFee: 180, standardDays: "4-7", expressDays: "2-3", sortOrder: 3 },
    }),
  };
  const zoneFor = (pin: string) => (pin.startsWith("400") ? zones.local : /^4[0-4]/.test(pin) ? zones.mh : zones.india);

  // Coupons
  const inAYear = new Date(Date.now() + 365 * 86400_000);
  await db.coupon.createMany({
    data: [
      { code: "WELCOME10", description: "10% off your first order (up to ₹150)", type: "PERCENT", value: 10, minOrder: 0, maxDiscount: 150, validTill: inAYear, firstOrderOnly: true },
      { code: "FESTIVE200", description: "₹200 off on orders above ₹1,499", type: "FLAT", value: 200, minOrder: 1499, validTill: inAYear },
      { code: "FREESHIP", description: "Free standard shipping on orders above ₹499", type: "FREE_SHIPPING", value: 0, minOrder: 499, validTill: inAYear },
      { code: "MONSOON15", description: "15% off monsoon sale (expired)", type: "PERCENT", value: 15, minOrder: 499, maxDiscount: 200, validTill: daysAgo(60), isActive: true },
    ],
  });

  // Categories + products
  console.log("Creating catalogue…");
  const catIds: Record<string, string> = {};
  for (const [i, c] of CATEGORIES.entries()) {
    const cat = await db.category.create({
      data: { name: c.name, slug: c.slug, description: c.description, image: `/categories/${c.slug}.jpg`, sortOrder: i },
    });
    catIds[c.slug] = cat.id;
  }

  const variantBySlug: Record<string, { id: string; price: number; productId: string; label: string; name: string; image: string }> = {};
  for (const [i, p] of PRODUCTS.entries()) {
    const product = await db.product.create({
      data: {
        name: p.name,
        slug: p.slug,
        shortDescription: p.short,
        description: p.description,
        ingredients: p.ingredients,
        shelfLife: p.shelfLife,
        storageTips: p.storage,
        categoryId: catIds[p.category],
        images: JSON.stringify([`/products/${p.slug}.jpg`, `/products/${p.slug}-2.jpg`]),
        tags: JSON.stringify(p.tags),
        isFeatured: !!p.featured,
        createdAt: daysAgo(p.tags.includes("new") ? 5 + i % 7 : 120 + i),
      },
    });
    for (const [label, price, mrp, grams] of p.variants) {
      const oos = OUT_OF_STOCK.some(([s, l]) => s === p.slug && l === label);
      const low = LOW_STOCK.find(([s, l]) => s === p.slug && l === label);
      const sku = `KC-${p.slug.split("-").map((w) => w.slice(0, 3).toUpperCase()).join("")}-${grams}`;
      const v = await db.productVariant.create({
        data: {
          productId: product.id,
          label,
          sku,
          price,
          mrp,
          weightGrams: grams,
          stockQty: oos ? 0 : low ? low[2] : 25 + Math.floor(rand() * 90),
        },
      });
      variantBySlug[`${p.slug}|${label}`] = { id: v.id, price, productId: product.id, label, name: p.name, image: `/products/${p.slug}.jpg` };
    }
  }

  // Hampers
  const hamperRecs: { id: string; price: number; name: string; image: string }[] = [];
  for (const h of HAMPERS) {
    const items = h.items.map(([slug, label, qty]) => {
      const v = variantBySlug[`${slug}|${label}`];
      if (!v) throw new Error(`Missing variant ${slug} ${label}`);
      return { variantId: v.id, quantity: qty, price: v.price };
    });
    const worth = items.reduce((s, i) => s + i.price * i.quantity, 0);
    const hamper = await db.hamper.create({
      data: {
        name: h.name,
        slug: h.slug,
        description: h.description,
        price: h.price,
        mrp: Math.max(worth, h.price + 100),
        image: `/products/hamper-${h.slug}.jpg`,
        items: { create: items.map(({ variantId, quantity }) => ({ variantId, quantity })) },
      },
    });
    hamperRecs.push({ id: hamper.id, price: h.price, name: h.name, image: hamper.image });
  }

  // Users
  console.log("Creating users and orders…");
  await db.user.create({ data: { phone: "9999999999", name: "Meera Kulkarni", email: "owner@kesarandco.example", role: "ADMIN" } });
  const demo = await db.user.create({
    data: {
      phone: "8888888888",
      name: "Priya Sharma",
      email: "priya@example.com",
      addresses: {
        create: [
          { name: "Priya Sharma", phone: "8888888888", line1: "Flat 402, Sai Krupa Apartments", line2: "Tilak Road", landmark: "Near Ganpati Mandir", city: "Pune", state: "Maharashtra", pincode: "411030", isDefault: true },
          { name: "Priya Sharma (Office)", phone: "8888888888", line1: "3rd Floor, Prestige Tech Park", line2: "Outer Ring Road", landmark: "Opp. Metro Station", city: "Bengaluru", state: "Karnataka", pincode: "560103", isDefault: false },
        ],
      },
    },
  });

  const customers: (Awaited<ReturnType<typeof db.user.create>> & { pincode: string; addresses: { name: string; phone: string; line1: string; line2: string | null; landmark: string | null; city: string; state: string; pincode: string }[] })[] = [];
  for (const c of CUSTOMERS) {
    const u = await db.user.create({
      data: {
        phone: c.phone,
        name: c.name,
        createdAt: daysAgo(40 + Math.floor(rand() * 200)),
        addresses: {
          create: {
            name: c.name,
            phone: c.phone,
            line1: `${10 + Math.floor(rand() * 300)}, ${pick(STREETS)}`,
            city: c.city,
            state: c.state,
            pincode: c.pincode,
            isDefault: true,
          },
        },
      },
      include: { addresses: true },
    });
    customers.push({ ...u, pincode: c.pincode });
  }

  // Orders (25 from seeded customers + 3 for the demo customer)
  const STATUSES_PLAN = [
    "DELIVERED", "DELIVERED", "DELIVERED", "DELIVERED", "DELIVERED", "DELIVERED", "DELIVERED", "DELIVERED",
    "SHIPPED", "SHIPPED", "OUT_FOR_DELIVERY", "PACKED", "PACKED", "CONFIRMED", "CONFIRMED", "CONFIRMED",
    "PLACED", "PLACED", "CANCELLED", "CANCELLED", "RETURNED", "RETURN_REQUESTED", "DELIVERED", "SHIPPED", "CONFIRMED",
  ];
  const FLOW = ["PLACED", "CONFIRMED", "PACKED", "SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED"];
  const variantList = Object.values(variantBySlug);
  let orderNo = 1001;

  type Plan = { user: { id: string; name: string; phone: string; addresses: { name: string; phone: string; line1: string; line2: string | null; landmark: string | null; city: string; state: string; pincode: string }[] }; status: string; day: number; method?: string };
  const plans: Plan[] = STATUSES_PLAN.map((status, i) => ({
    user: customers[i % customers.length],
    status,
    day: status === "PLACED" ? Math.floor(rand() * 2) : status === "CONFIRMED" ? 1 + Math.floor(rand() * 3) : status === "PACKED" ? 2 + Math.floor(rand() * 2) : 3 + Math.floor(rand() * 27),
  }));
  const demoUser = await db.user.findUniqueOrThrow({ where: { id: demo.id }, include: { addresses: true } });
  plans.push({ user: demoUser, status: "DELIVERED", day: 4, method: "UPI" });
  plans.push({ user: demoUser, status: "SHIPPED", day: 2, method: "COD" });
  plans.push({ user: demoUser, status: "DELIVERED", day: 21, method: "CARD" });
  plans.sort((a, b) => b.day - a.day);

  const purchases: { userId: string; productId: string }[] = [];
  for (const plan of plans) {
    const created = daysAgo(plan.day, 9 + Math.floor(rand() * 11));
    const lines: { variantId?: string; hamperId?: string; productId?: string; name: string; label: string; image: string; price: number; qty: number }[] = [];
    const nLines = 1 + Math.floor(rand() * 3);
    for (let i = 0; i < nLines; i++) {
      const v = pick(variantList);
      if (lines.some((l) => l.variantId === v.id)) continue;
      lines.push({ variantId: v.id, productId: v.productId, name: v.name, label: v.label, image: v.image, price: v.price, qty: 1 + Math.floor(rand() * 2) });
    }
    if (rand() < 0.25) {
      const h = pick(hamperRecs);
      lines.push({ hamperId: h.id, name: h.name, label: "Gift hamper", image: h.image, price: h.price, qty: 1 });
    }
    const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
    const addr = plan.user.addresses[0];
    const zone = zoneFor(addr.pincode);
    const express = zone.expressFee != null && rand() < 0.2;
    const shippingFee = express ? zone.expressFee! : subtotal >= 999 ? 0 : zone.standardFee;
    const useFestive = subtotal >= 1499 && rand() < 0.4;
    const discount = useFestive ? 200 : 0;
    const method = plan.method ?? (subtotal + shippingFee <= 3000 && rand() < 0.35 ? "COD" : pick(["UPI", "UPI", "CARD", "NETBANKING"]));
    const codFee = method === "COD" ? 40 : 0;
    const total = subtotal - discount + shippingFee + codFee;

    const status = plan.status;
    const reached = status === "CANCELLED" ? ["PLACED", "CONFIRMED", "CANCELLED"]
      : status === "RETURNED" ? [...FLOW, "RETURN_REQUESTED", "RETURNED"]
      : status === "RETURN_REQUESTED" ? [...FLOW, "RETURN_REQUESTED"]
      : FLOW.slice(0, FLOW.indexOf(status) + 1);
    const span = Math.max(plan.day * 24 - 4, reached.length);
    const history = reached.map((s, i) => ({
      status: s,
      note: s === "PLACED" ? "Order placed" : s === "SHIPPED" ? "Handed over to Delhivery" : s === "CANCELLED" ? "Cancelled by customer" : s === "RETURN_REQUESTED" ? "Customer requested a return" : null,
      createdAt: hours(created, i === 0 ? 0 : Math.min(span, (span / reached.length) * i)),
    }));
    const shipped = reached.includes("SHIPPED");
    const paymentStatus = method === "COD"
      ? (reached.includes("DELIVERED") ? (status === "RETURNED" ? "REFUNDED" : "PAID") : "PENDING")
      : status === "CANCELLED" || status === "RETURNED" ? "REFUNDED" : "PAID";

    const order = await db.order.create({
      data: {
        orderNumber: `KC-${orderNo++}`,
        userId: plan.user.id,
        addressSnapshot: JSON.stringify({ name: addr.name, phone: addr.phone, line1: addr.line1, line2: addr.line2, landmark: addr.landmark, city: addr.city, state: addr.state, pincode: addr.pincode }),
        subtotal,
        shippingFee,
        codFee,
        discount,
        total,
        couponCode: useFestive ? "FESTIVE200" : null,
        shippingMethod: express ? "EXPRESS" : "STANDARD",
        paymentMethod: method,
        paymentStatus,
        paymentRef: method === "COD" ? null : `MOCK-${Math.floor(rand() * 1e8).toString(16).toUpperCase()}`,
        status,
        courierName: shipped ? "Delhivery" : null,
        trackingNumber: shipped ? `DLV${Math.floor(1e9 + rand() * 9e9)}` : null,
        isGift: rand() < 0.15,
        returnReason: status.startsWith("RETURN") ? "Pack arrived damaged" : null,
        estimatedDelivery: hours(created, 24 * (express ? 2 : 5)),
        createdAt: created,
        items: {
          create: lines.map((l) => ({
            variantId: l.variantId ?? null,
            hamperId: l.hamperId ?? null,
            productId: l.productId ?? null,
            nameSnapshot: l.name,
            variantLabel: l.label,
            image: l.image,
            qty: l.qty,
            unitPrice: l.price,
            lineTotal: l.price * l.qty,
          })),
        },
        history: { create: history },
      },
    });
    void order;
    if (reached.includes("DELIVERED")) {
      for (const l of lines) if (l.productId) purchases.push({ userId: plan.user.id, productId: l.productId });
    }
  }

  // Reviews: 40 approved + 3 pending, written by customers who bought (plus extra seeded buyers).
  console.log("Creating reviews…");
  const productIds = (await db.product.findMany({ select: { id: true, tags: true } }))
    .sort((a, b) => Number(b.tags.includes("bestseller")) - Number(a.tags.includes("bestseller")));
  const reviewers = customers;
  const reviewPairs = new Set<string>();
  const reviews: { userId: string; productId: string; rating: number; title: string; comment: string; isApproved: boolean; createdAt: Date }[] = [];
  for (const p of purchases) {
    const key = `${p.userId}|${p.productId}`;
    if (reviewPairs.has(key) || p.userId === demo.id) continue;
    reviewPairs.add(key);
    const [rating, title, comment] = pick(REVIEW_TEXT);
    reviews.push({ ...p, rating, title, comment, isApproved: true, createdAt: daysAgo(Math.floor(rand() * 25)) });
  }
  let i = 0;
  while (reviews.length < 40) {
    const productId = productIds[i % productIds.length].id;
    const userId = reviewers[(i * 3) % reviewers.length].id;
    i++;
    const key = `${userId}|${productId}`;
    if (reviewPairs.has(key)) continue;
    reviewPairs.add(key);
    const [rating, title, comment] = pick(REVIEW_TEXT);
    reviews.push({ userId, productId, rating, title, comment, isApproved: true, createdAt: daysAgo(Math.floor(rand() * 60)) });
  }
  reviews.length = 40;
  const pending: [number, string, string][] = [
    [4, "Good but pricey", "Quality is excellent, though slightly expensive compared to local shops."],
    [5, "Ordering again!", "Second time ordering, consistent quality. The packaging is so pretty for gifting."],
    [2, "Pack was leaking", "The taste is fine but the oil leaked a bit in transit. Please pack better."],
  ];
  for (const [k, [rating, title, comment]] of pending.entries()) {
    const productId = productIds[k].id;
    let userId = reviewers[(k + 5) % reviewers.length].id;
    if (reviewPairs.has(`${userId}|${productId}`)) userId = reviewers[(k + 7) % reviewers.length].id;
    reviews.push({ userId, productId, rating, title, comment, isApproved: false, createdAt: daysAgo(k) });
  }
  await db.review.createMany({ data: reviews });

  // Aggregate ratings from approved reviews.
  const agg = await db.review.groupBy({ by: ["productId"], where: { isApproved: true }, _avg: { rating: true }, _count: true });
  for (const a of agg) {
    await db.product.update({ where: { id: a.productId }, data: { avgRating: Math.round((a._avg.rating ?? 0) * 10) / 10, reviewCount: a._count } });
  }

  // Enquiries
  await db.enquiry.createMany({
    data: [
      { type: "BULK_CORPORATE", name: "Rahul Verma", phone: "9876500011", email: "rahul@acme.example", company: "Acme Technologies", quantity: "150 boxes", message: "Looking for 150 Diwali gift boxes with our logo on the sleeve, delivery to Pune office by 25th October.", createdAt: daysAgo(3) },
      { type: "CONTACT", name: "Lata Gokhale", phone: "9876500022", email: "lata@example.com", message: "Do you ship to Dubai? My son lives there and misses your goda masala!", createdAt: daysAgo(1) },
      { type: "BULK_CORPORATE", name: "Pooja Shah", phone: "9876500033", company: "Shah Weddings", quantity: "300 hampers", message: "Need wedding return-gift hampers (dry fruits) for 300 guests in December. Please share options.", handled: true, createdAt: daysAgo(12) },
    ],
  });

  // A saved wishlist for the demo customer
  const wl = await db.product.findMany({ where: { slug: { in: ["medjool-dates", "dink-laddoo", "goda-masala"] } } });
  await db.wishlist.createMany({ data: wl.map((p) => ({ userId: demo.id, productId: p.id })) });

  const counts = {
    products: await db.product.count(),
    variants: await db.productVariant.count(),
    hampers: await db.hamper.count(),
    orders: await db.order.count(),
    reviews: await db.review.count(),
    pendingReviews: await db.review.count({ where: { isApproved: false } }),
  };
  console.log("Seeded:", counts);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
