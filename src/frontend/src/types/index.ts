export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  category: string;
  imageUrl: string;
  images?: string[];
  stock: number;
  rating: number;
  reviewCount: number;
  tags?: string[];
  brand?: string;
  isNew?: boolean;
  isFeatured?: boolean;
  discount?: number;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface CartItemResolved extends CartItem {
  product: Product;
  subtotal: number;
}

export type OrderStatus =
  | "pending"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

export interface OrderItem {
  productId: string;
  productName: string;
  price: number;
  quantity: number;
  imageUrl?: string;
}

export interface Address {
  id: string;
  fullName: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phone?: string;
  email?: string;
  isDefault?: boolean;
}

export interface Order {
  id: string;
  userId: string;
  items: OrderItem[];
  totalAmount: number;
  status: OrderStatus;
  shippingAddress: Address;
  paymentMethod: string;
  paymentStatus: "pending" | "paid" | "failed" | "refunded";
  couponCode?: string;
  discountAmount?: number;
  createdAt: string;
  updatedAt?: string;
  trackingNumber?: string;
  estimatedDelivery?: string;
}

export interface Coupon {
  id: string;
  code: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
  minOrderAmount?: number;
  maxUses?: number;
  usedCount: number;
  expiresAt?: string;
  isActive: boolean;
}

export interface UserProfile {
  id: string;
  displayName?: string;
  email?: string;
  phone?: string;
  avatar?: string;
  isEmailSubscribed: boolean;
  isAdmin: boolean;
  createdAt: string;
}

export interface Review {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  rating: number;
  title?: string;
  body: string;
  createdAt: string;
  helpful?: number;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon?: string;
  productCount?: number;
  imageUrl?: string;
  description?: string;
  parentId?: number;
  createdAt?: number;
}

export interface AdminCategory {
  id: number;
  name: string;
  description: string;
  parentId?: number;
  imageUrl?: string;
  createdAt: number;
}

export interface AdminSession {
  token: string;
  expiresAt: number;
  principal: string;
}

export interface CreateOrderInput {
  items: CartItem[];
  shippingAddressId?: string;
  shippingAddress?: Address;
  paymentMethod: string;
  couponCode?: string;
}

export interface InvoiceItem {
  productId: bigint;
  productName: string;
  quantity: bigint;
  unitPrice: bigint;
  lineTotal: bigint;
}

export type EmailAuthStep =
  | "idle"
  | "signup-form"
  | "otp-display"
  | "otp-verify"
  | "login-form"
  | "complete";

export interface EmailAuthState {
  step: EmailAuthStep;
  email?: string;
  otpCode?: string;
  error?: string;
}

export interface Invoice {
  invoiceId: string;
  orderId: string;
  invoiceNumber: string;
  issuedAt: bigint;
  items: InvoiceItem[];
  subtotal: bigint;
  shippingCost: bigint;
  taxAmount: bigint;
  totalAmount: bigint;
  paymentMethod: string;
  paymentRef: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  shippingAddress: {
    name: string;
    line1?: string;
    line2?: string;
    city: string;
    state: string;
    postalCode?: string;
    country: string;
    phone?: string;
    email?: string;
    street: string;
    zip: string;
  };
  shopName: string;
  shopAddress: string;
  shopContact: string;
  discountAmount?: bigint;
  orderStatus?: string;
}
