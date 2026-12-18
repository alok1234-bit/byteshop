import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface UserProfile {
    principal: Principal;
    emailSubscription?: string;
}
export interface Address {
    id: bigint;
    zip: string;
    street: string;
    country: string;
    city: string;
    name: string;
    state: string;
    isDefault: boolean;
}
export interface TransformationOutput {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface CategoryInput {
    name: string;
    description: string;
    imageUrl?: string;
    parentId?: CategoryId;
}
export interface OrderItem {
    productId: bigint;
    productName: string;
    imageUrl: string;
    quantity: bigint;
    price: bigint;
}
export interface SocialLinks {
    twitter?: string;
    instagram?: string;
    facebook?: string;
}
export interface AddressInput {
    zip: string;
    street: string;
    country: string;
    city: string;
    name: string;
    state: string;
    isDefault: boolean;
}
export interface AuditEntry {
    action: string;
    adminPrincipal: string;
    timestamp: bigint;
    details: string;
}
export interface TransformationInput {
    context: Uint8Array;
    response: http_request_result;
}
export interface CouponValidation {
    valid: boolean;
    message: string;
    discount: bigint;
}
export interface CreateOrderInput {
    razorpayPaymentId?: string;
    couponCode?: string;
    shippingMethod: string;
    razorpayOrderId?: string;
    shippingAddress: ShippingAddress;
    stripePaymentIntentId?: string;
    items: Array<{
        productId: bigint;
        quantity: bigint;
    }>;
}
export interface Review {
    userId: Principal;
    createdAt: bigint;
    productId: bigint;
    comment: string;
    rating: bigint;
}
export interface PaymentConfig {
    webhookSecret: string;
    enableUpi: boolean;
    razorpayKeyId: string;
    razorpayKeySecret: string;
    isLive: boolean;
    enableCard: boolean;
    enableBankTransfer: boolean;
}
export interface Category {
    id: CategoryId;
    name: string;
    createdAt: bigint;
    description: string;
    imageUrl?: string;
    parentId?: CategoryId;
}
export interface ProductInput {
    imageUrls: Array<string>;
    published: boolean;
    name: string;
    description: string;
    stock: bigint;
    isFeatured: boolean;
    category: string;
    mediaUrls: Array<string>;
    brand?: string;
    price: bigint;
    condition: string;
}
export interface InvoiceItem {
    lineTotal: bigint;
    productId: bigint;
    productName: string;
    quantity: bigint;
    unitPrice: bigint;
}
export interface ShippingAddress {
    zip: string;
    street: string;
    country: string;
    city: string;
    name: string;
    email: string;
    state: string;
    phone: string;
}
export interface Coupon {
    id: bigint;
    active: boolean;
    discountValue: bigint;
    minPurchase: bigint;
    expiresAt: bigint;
    code: string;
    discountType: DiscountType;
    usedCount: bigint;
    usageLimit: bigint;
}
export interface Invoice {
    customerName: string;
    paymentMethod: string;
    customerPhone: string;
    invoiceId: string;
    shopContact: string;
    orderId: string;
    invoiceNumber: string;
    shippingCost: bigint;
    totalAmount: bigint;
    shopName: string;
    shippingAddress: ShippingAddress;
    issuedAt: bigint;
    items: Array<InvoiceItem>;
    taxAmount: bigint;
    paymentRef: string;
    customerEmail: string;
    shopAddress: string;
    subtotal: bigint;
}
export interface Order {
    id: bigint;
    razorpayPaymentId?: string;
    status: OrderStatus;
    couponCode?: string;
    trackingNumber?: string;
    total: bigint;
    userId: Principal;
    createdAt: bigint;
    shippingMethod: string;
    razorpayOrderId?: string;
    discount: bigint;
    shippingAddress: ShippingAddress;
    stripePaymentIntentId?: string;
    items: Array<OrderItem>;
    subtotal: bigint;
}
export interface RazorpayOrderResult {
    razorpayOrderId: string;
    currency: string;
    amount: bigint;
}
export interface http_request_result {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface http_header {
    value: string;
    name: string;
}
export interface SiteSettings {
    socialLinks: SocialLinks;
    businessAddress: string;
    siteName: string;
    siteDescription: string;
    contactEmail: string;
    contactPhone: string;
}
export interface PublicPaymentConfig {
    enableUpi: boolean;
    isLive: boolean;
    enableCard: boolean;
    enableBankTransfer: boolean;
}
export interface CartItemResolved {
    productId: bigint;
    productName: string;
    stock: bigint;
    imageUrl: string;
    quantity: bigint;
    category: string;
    brand?: string;
    price: bigint;
    subtotal: bigint;
    condition?: string;
}
export type CategoryId = bigint;
export interface CouponInput {
    discountValue: bigint;
    minPurchase: bigint;
    expiresAt: bigint;
    code: string;
    discountType: DiscountType;
    usageLimit: bigint;
}
export interface SiteSettingsInput {
    socialLinks?: SocialLinks;
    businessAddress?: string;
    siteName?: string;
    siteDescription?: string;
    contactEmail?: string;
    contactPhone?: string;
}
export interface Product {
    id: bigint;
    imageUrls: Array<string>;
    published: boolean;
    name: string;
    description: string;
    stock: bigint;
    isFeatured: boolean;
    category: string;
    mediaUrls: Array<string>;
    brand?: string;
    rating: number;
    price: bigint;
    condition: string;
}
export interface Category__1 {
    id: string;
    name: string;
}
export enum DiscountType {
    fixed = "fixed",
    percentage = "percentage"
}
export enum OrderStatus {
    shipped = "shipped",
    cancelled = "cancelled",
    pending = "pending",
    delivered = "delivered",
    processing = "processing"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addReview(productId: bigint, rating: bigint, comment: string): Promise<void>;
    addToCart(productId: bigint, quantity: bigint): Promise<void>;
    addToWishlist(productId: bigint): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    checkEmailRegistered(email: string): Promise<boolean>;
    clearCart(): Promise<void>;
    createCategory(input: CategoryInput): Promise<{
        __kind__: "ok";
        ok: Category;
    } | {
        __kind__: "err";
        err: string;
    }>;
    createCoupon(input: CouponInput): Promise<Coupon>;
    createOrder(input: CreateOrderInput): Promise<Order>;
    createProduct(input: ProductInput): Promise<Product>;
    createRazorpayOrder(amount: bigint, currency: string, orderId: string): Promise<{
        __kind__: "ok";
        ok: RazorpayOrderResult;
    } | {
        __kind__: "err";
        err: string;
    }>;
    deleteAddress(id: bigint): Promise<boolean>;
    deleteCategory(id: bigint): Promise<{
        __kind__: "ok";
        ok: null;
    } | {
        __kind__: "err";
        err: string;
    }>;
    deleteCoupon(code: string): Promise<boolean>;
    deleteProduct(id: bigint): Promise<boolean>;
    getAddresses(): Promise<Array<Address>>;
    getAdminSessionToken(): Promise<{
        __kind__: "ok";
        ok: string;
    } | {
        __kind__: "err";
        err: string;
    }>;
    getAllInvoices(): Promise<Array<Invoice>>;
    getAllOrders(): Promise<Array<Order>>;
    getAllProductsAdmin(): Promise<Array<Product>>;
    getAuditLogs(): Promise<Array<AuditEntry>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCart(): Promise<Array<CartItemResolved>>;
    getCategories(): Promise<Array<Category__1>>;
    getCoupons(): Promise<Array<Coupon>>;
    getInvoice(invoiceId: string): Promise<Invoice | null>;
    getInvoiceByOrderId(orderId: string): Promise<Invoice | null>;
    getOrderById(id: bigint): Promise<Order | null>;
    getOrders(): Promise<Array<Order>>;
    getPaymentConfig(): Promise<PaymentConfig | null>;
    getProduct(id: bigint): Promise<Product | null>;
    getProductReviews(productId: bigint): Promise<Array<Review>>;
    getPublicPaymentConfig(): Promise<PublicPaymentConfig>;
    getSiteSettings(): Promise<SiteSettings>;
    getUserProfile(): Promise<UserProfile | null>;
    getWishlist(): Promise<Array<Product>>;
    isAdmin(): Promise<boolean>;
    isCallerAdmin(): Promise<boolean>;
    listCategories(): Promise<Array<Category>>;
    listProducts(category: string | null, search: string | null): Promise<Array<Product>>;
    listSubcategories(parentId: bigint): Promise<Array<Category>>;
    loginEmail(email: string, password: string): Promise<{
        __kind__: "ok";
        ok: string;
    } | {
        __kind__: "err";
        err: string;
    }>;
    removeFromCart(productId: bigint): Promise<void>;
    removeFromWishlist(productId: bigint): Promise<void>;
    saveAddress(input: AddressInput): Promise<Address>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    setAdminCredentials(username: string, password: string): Promise<{
        __kind__: "ok";
        ok: null;
    } | {
        __kind__: "err";
        err: string;
    }>;
    setAdminPin(pin: string): Promise<{
        __kind__: "ok";
        ok: null;
    } | {
        __kind__: "err";
        err: string;
    }>;
    setPaymentConfig(config: PaymentConfig): Promise<{
        __kind__: "ok";
        ok: null;
    } | {
        __kind__: "err";
        err: string;
    }>;
    signupInitiate(email: string, password: string): Promise<{
        __kind__: "ok";
        ok: {
            otp: string;
        };
    } | {
        __kind__: "err";
        err: string;
    }>;
    signupVerify(email: string, otp: string): Promise<{
        __kind__: "ok";
        ok: string;
    } | {
        __kind__: "err";
        err: string;
    }>;
    transformPaymentResponse(input: TransformationInput): Promise<TransformationOutput>;
    updateCartItem(productId: bigint, quantity: bigint): Promise<void>;
    updateCategory(id: bigint, input: CategoryInput): Promise<{
        __kind__: "ok";
        ok: Category;
    } | {
        __kind__: "err";
        err: string;
    }>;
    updateEmailSubscription(email: string | null): Promise<void>;
    updateOrderStatus(id: bigint, status: OrderStatus, trackingNumber: string | null): Promise<Order | null>;
    updateProduct(id: bigint, input: ProductInput): Promise<Product | null>;
    updateSiteSettings(input: SiteSettingsInput): Promise<{
        __kind__: "ok";
        ok: SiteSettings;
    } | {
        __kind__: "err";
        err: string;
    }>;
    validateCoupon(code: string, orderTotal: bigint): Promise<CouponValidation>;
    verifyAdminCredentials(username: string, password: string): Promise<{
        __kind__: "ok";
        ok: string;
    } | {
        __kind__: "err";
        err: string;
    }>;
    verifyAdminPin(pin: string): Promise<{
        __kind__: "ok";
        ok: null;
    } | {
        __kind__: "err";
        err: string;
    }>;
    verifyRazorpayPayment(razorpayOrderId: string, razorpayPaymentId: string, razorpaySignature: string): Promise<{
        __kind__: "ok";
        ok: null;
    } | {
        __kind__: "err";
        err: string;
    }>;
}
