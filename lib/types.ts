export const ROLES = ["CUSTOMER", "ADMIN"] as const;
export type Role = (typeof ROLES)[number];

export const ORDER_STATUSES = [
  "PLACED",
  "CONFIRMED",
  "PACKED",
  "SHIPPED",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "CANCELLED",
  "RETURN_REQUESTED",
  "RETURNED",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

/** The happy-path sequence an order moves through. */
export const STATUS_FLOW: OrderStatus[] = [
  "PLACED",
  "CONFIRMED",
  "PACKED",
  "SHIPPED",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
];

export const STATUS_LABEL: Record<OrderStatus, string> = {
  PLACED: "Placed",
  CONFIRMED: "Confirmed",
  PACKED: "Packed",
  SHIPPED: "Shipped",
  OUT_FOR_DELIVERY: "Out for delivery",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
  RETURN_REQUESTED: "Return requested",
  RETURNED: "Returned",
};

export const PAYMENT_METHODS = ["UPI", "CARD", "NETBANKING", "COD"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const PAYMENT_STATUSES = ["PENDING", "PAID", "FAILED", "REFUNDED"] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const SHIPPING_METHODS = ["STANDARD", "EXPRESS"] as const;
export type ShippingMethod = (typeof SHIPPING_METHODS)[number];

export const COUPON_TYPES = ["FLAT", "PERCENT", "FREE_SHIPPING"] as const;
export type CouponType = (typeof COUPON_TYPES)[number];

export const ENQUIRY_TYPES = ["CONTACT", "BULK_CORPORATE"] as const;
export type EnquiryType = (typeof ENQUIRY_TYPES)[number];

export const PRODUCT_TAGS = [
  "bestseller",
  "new",
  "spicy",
  "jain",
  "no-onion-garlic",
  "sugar-free",
  "vegan",
] as const;

export const TAG_LABEL: Record<string, string> = {
  bestseller: "Bestseller",
  new: "New",
  spicy: "Spicy",
  jain: "Jain",
  "no-onion-garlic": "No onion-garlic",
  "sugar-free": "Sugar-free",
  vegan: "Vegan",
};

/** An item in the client cart (persisted to localStorage / Cart table). */
export type CartItem =
  | {
      kind: "variant";
      variantId: string;
      qty: number;
      comboKey?: string;
    }
  | {
      kind: "hamper";
      hamperId: string;
      qty: number;
      giftWrap?: boolean;
      giftMessage?: string;
    };

export type AddressSnapshot = {
  name: string;
  phone: string;
  line1: string;
  line2?: string | null;
  landmark?: string | null;
  city: string;
  state: string;
  pincode: string;
};

export type SessionUser = {
  id: string;
  phone: string;
  name: string;
  role: Role;
};
