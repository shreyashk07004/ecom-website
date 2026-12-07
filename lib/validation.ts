import { z } from "zod";
import { COUPON_TYPES, ORDER_STATUSES, PAYMENT_METHODS, SHIPPING_METHODS } from "./types";

export const phoneSchema = z
  .string()
  .trim()
  .transform((s) => s.replace(/\D/g, "").replace(/^91(?=\d{10}$)/, ""))
  .refine((s) => /^[6-9]\d{9}$/.test(s), "Enter a valid 10-digit mobile number");

export const pincodeSchema = z.string().trim().regex(/^[1-9][0-9]{5}$/, "Enter a valid 6-digit pincode");

export const otpRequestSchema = z.object({ phone: phoneSchema });
export const otpVerifySchema = z.object({
  phone: phoneSchema,
  otp: z.string().trim().regex(/^\d{6}$/, "Enter the 6-digit OTP"),
  name: z.string().trim().min(2, "Please enter your name").max(60).optional(),
});

export const cartItemSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("variant"),
    variantId: z.string().min(1),
    qty: z.number().int().min(1).max(50),
    comboKey: z.string().optional(),
  }),
  z.object({
    kind: z.literal("hamper"),
    hamperId: z.string().min(1),
    qty: z.number().int().min(1).max(50),
    giftWrap: z.boolean().optional(),
    giftMessage: z.string().max(200).optional(),
  }),
]);
export const cartItemsSchema = z.array(cartItemSchema).max(100);

export const quoteSchema = z.object({
  items: cartItemsSchema,
  couponCode: z.string().trim().max(30).optional().nullable(),
  pincode: z.string().trim().optional().nullable(),
  shippingMethod: z.enum(SHIPPING_METHODS).default("STANDARD"),
  paymentMethod: z.enum(PAYMENT_METHODS).optional().nullable(),
  orderGiftWrap: z.boolean().optional(),
});

export const addressSchema = z.object({
  name: z.string().trim().min(2, "Enter the recipient's name").max(60),
  phone: phoneSchema,
  line1: z.string().trim().min(3, "Enter house / flat and street").max(120),
  line2: z.string().trim().max(120).optional().nullable(),
  landmark: z.string().trim().max(80).optional().nullable(),
  city: z.string().trim().min(2, "Enter the city").max(60),
  state: z.string().trim().min(2, "Enter the state").max(60),
  pincode: pincodeSchema,
  isDefault: z.boolean().optional(),
});
export type AddressInput = z.infer<typeof addressSchema>;

export const placeOrderSchema = z.object({
  items: cartItemsSchema.min(1, "Your cart is empty"),
  addressId: z.string().optional().nullable(),
  address: addressSchema.optional().nullable(),
  shippingMethod: z.enum(SHIPPING_METHODS),
  paymentMethod: z.enum(PAYMENT_METHODS),
  couponCode: z.string().trim().max(30).optional().nullable(),
  isGift: z.boolean().default(false),
  giftMessage: z.string().trim().max(200).optional().nullable(),
  orderGiftWrap: z.boolean().optional(),
  notes: z.string().trim().max(300).optional().nullable(),
});

export const reviewSchema = z.object({
  productId: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().min(3, "Add a short title").max(80),
  comment: z.string().trim().min(10, "Tell us a little more (at least 10 characters)").max(1000),
});

export const enquirySchema = z.object({
  type: z.enum(["CONTACT", "BULK_CORPORATE"]),
  name: z.string().trim().min(2, "Enter your name").max(80),
  phone: phoneSchema,
  email: z.string().trim().email("Enter a valid email").optional().or(z.literal("")),
  company: z.string().trim().max(100).optional(),
  quantity: z.string().trim().max(50).optional(),
  message: z.string().trim().min(10, "Please add a few details (at least 10 characters)").max(2000),
});

export const newsletterSchema = z.object({ email: z.string().trim().email("Enter a valid email") });

export const notifySchema = z.object({ variantId: z.string().min(1), phone: phoneSchema });

export const returnSchema = z.object({ reason: z.string().trim().min(5, "Tell us why you're returning").max(300) });

export const statusUpdateSchema = z.object({
  status: z.enum(ORDER_STATUSES),
  note: z.string().trim().max(300).optional(),
  courierName: z.string().trim().max(60).optional(),
  trackingNumber: z.string().trim().max(60).optional(),
});

export const couponSchema = z.object({
  code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9]{3,20}$/, "3–20 letters or digits"),
  description: z.string().trim().max(120).default(""),
  type: z.enum(COUPON_TYPES),
  value: z.coerce.number().int().min(0),
  minOrder: z.coerce.number().int().min(0),
  maxDiscount: z.coerce.number().int().min(0).optional().nullable(),
  validTill: z.string().optional().nullable(),
  isActive: z.boolean(),
  usageLimit: z.coerce.number().int().min(1).optional().nullable(),
  firstOrderOnly: z.boolean(),
});

export const variantInputSchema = z.object({
  id: z.string().optional(),
  label: z.string().trim().min(1),
  sku: z.string().trim().min(2),
  price: z.coerce.number().int().min(1),
  mrp: z.coerce.number().int().min(1),
  stockQty: z.coerce.number().int().min(0),
  weightGrams: z.coerce.number().int().min(1),
});

export const productInputSchema = z.object({
  name: z.string().trim().min(2),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]+$/, "Lowercase letters, numbers and dashes only"),
  shortDescription: z.string().trim().min(5).max(200),
  description: z.string().trim().min(10),
  ingredients: z.string().trim().min(2),
  shelfLife: z.string().trim().min(2),
  storageTips: z.string().trim().min(2),
  categoryId: z.string().min(1),
  images: z.array(z.string()).min(1, "Add at least one image"),
  tags: z.array(z.string()),
  isFeatured: z.boolean(),
  isActive: z.boolean(),
  variants: z.array(variantInputSchema).min(1, "Add at least one variant"),
});
export type ProductInput = z.infer<typeof productInputSchema>;

export const hamperInputSchema = z.object({
  name: z.string().trim().min(2),
  slug: z.string().trim().regex(/^[a-z0-9-]+$/),
  description: z.string().trim().min(10),
  price: z.coerce.number().int().min(1),
  mrp: z.coerce.number().int().min(1),
  image: z.string().min(1),
  isActive: z.boolean(),
  items: z.array(z.object({ variantId: z.string().min(1), quantity: z.coerce.number().int().min(1) })).min(1),
});

export const settingsSchema = z.object({
  freeShippingAbove: z.coerce.number().int().min(0),
  codFee: z.coerce.number().int().min(0),
  codMaxOrder: z.coerce.number().int().min(0),
  giftWrapFee: z.coerce.number().int().min(0),
  storeOpen: z.boolean(),
  announcement: z.string().trim().max(140),
});

export const zoneSchema = z.object({
  id: z.string(),
  name: z.string().trim().min(2),
  pincodePrefixes: z.string().trim().min(1),
  standardFee: z.coerce.number().int().min(0),
  expressFee: z.coerce.number().int().min(0).optional().nullable(),
  standardDays: z.string().trim().regex(/^\d+(-\d+)?$/),
  expressDays: z.string().trim().regex(/^\d+(-\d+)?$/).optional().nullable().or(z.literal("")),
});

/** First validation error message, for friendly toasts. */
export function firstError(err: z.ZodError): string {
  return err.issues[0]?.message ?? "Please check the form";
}
