import { createActor } from "@/backend";
import { useStore } from "@/store/useStore";
import type { Invoice } from "@/types";
import type {
  Address,
  CartItem,
  CartItemResolved,
  Category,
  Coupon,
  CreateOrderInput,
  Order,
  Product,
  Review,
  UserProfile,
} from "@/types";
import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

// ---------------------------------------------------------------------------
// Mock data — backend has no methods yet; these stubs let pages render
// ---------------------------------------------------------------------------

const MOCK_CATEGORIES: Category[] = [
  { id: "1", name: "Electronics", slug: "electronics", productCount: 142 },
  { id: "2", name: "Clothing & Fashion", slug: "clothing", productCount: 89 },
  { id: "3", name: "Home & Garden", slug: "home-garden", productCount: 64 },
  { id: "4", name: "Sports & Outdoors", slug: "sports", productCount: 51 },
  { id: "5", name: "Books & Media", slug: "books", productCount: 38 },
];

const MOCK_PRODUCTS: Product[] = [
  {
    id: "1",
    name: "Wireless Noise-Cancelling Headphones",
    description:
      "Premium audio experience with 30-hour battery and active noise cancellation.",
    price: 299.99,
    originalPrice: 399.99,
    category: "electronics",
    imageUrl: "/assets/images/placeholder.svg",
    stock: 24,
    rating: 4.8,
    reviewCount: 312,
    brand: "SoundCore",
    isFeatured: true,
    discount: 25,
  },
  {
    id: "2",
    name: "Smart Watch Series 6",
    description:
      "Health monitoring, GPS, and 48-hour battery life in a sleek titanium frame.",
    price: 449.0,
    originalPrice: 549.0,
    category: "electronics",
    imageUrl: "/assets/images/placeholder.svg",
    stock: 18,
    rating: 4.6,
    reviewCount: 198,
    brand: "TechWear",
    isNew: true,
  },
  {
    id: "3",
    name: "Minimalist Leather Jacket",
    description:
      "Full-grain leather jacket with a modern cut and hidden pockets.",
    price: 189.99,
    category: "clothing",
    imageUrl: "/assets/images/placeholder.svg",
    stock: 12,
    rating: 4.7,
    reviewCount: 87,
    brand: "UrbanThread",
    isFeatured: true,
  },
  {
    id: "4",
    name: "Ergonomic Standing Desk",
    description:
      "Electric height-adjustable desk with memory presets and cable management.",
    price: 599.0,
    originalPrice: 749.0,
    category: "home-garden",
    imageUrl: "/assets/images/placeholder.svg",
    stock: 7,
    rating: 4.9,
    reviewCount: 256,
    brand: "FlexDesk",
    discount: 20,
  },
  {
    id: "5",
    name: "Trail Running Shoes",
    description:
      "Lightweight, waterproof trail shoes with superior grip on any terrain.",
    price: 129.99,
    category: "sports",
    imageUrl: "/assets/images/placeholder.svg",
    stock: 31,
    rating: 4.5,
    reviewCount: 143,
    brand: "PeakRun",
  },
  {
    id: "6",
    name: '4K OLED Monitor 27"',
    description:
      "Ultra-crisp 4K OLED display with 144Hz refresh rate and HDR10+.",
    price: 899.0,
    originalPrice: 1099.0,
    category: "electronics",
    imageUrl: "/assets/images/placeholder.svg",
    stock: 9,
    rating: 4.9,
    reviewCount: 421,
    brand: "ViewMaster",
    discount: 18,
    isFeatured: true,
  },
];

function loadMockCart(): CartItemResolved[] {
  try {
    const saved = localStorage.getItem("byteshop_cart");
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}
function saveMockCart(cart: CartItemResolved[]) {
  try {
    localStorage.setItem("byteshop_cart", JSON.stringify(cart));
  } catch {}
}
let MOCK_CART: CartItemResolved[] = loadMockCart();
let MOCK_WISHLIST: Product[] = [];
let MOCK_ORDERS: Order[] = [];
let MOCK_ADDRESSES: Address[] = [];

// ---------------------------------------------------------------------------
// Query hooks
// ---------------------------------------------------------------------------

export function useProducts(category?: string, search?: string) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<Product[]>({
    queryKey: ["products", category, search],
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 10,
    refetchOnWindowFocus: false,
    queryFn: async () => {
      if (actor) {
        try {
          const results = await actor.listProducts(
            category ?? null,
            search ?? null,
          );
          return results.map((p) => ({
            id: String(p.id),
            name: p.name,
            description: p.description,
            price: Number(p.price) / 100,
            category: p.category,
            imageUrl: p.imageUrls[0] ?? "/assets/images/placeholder.svg",
            images: p.imageUrls,
            stock: Number(p.stock),
            rating: p.rating,
            reviewCount: 0,
            brand: p.brand,
            isFeatured: p.isFeatured,
            condition: p.condition,
          }));
        } catch {
          // fall through to mock
        }
      }
      let products = MOCK_PRODUCTS;
      if (category) products = products.filter((p) => p.category === category);
      if (search) {
        const q = search.toLowerCase();
        products = products.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.description.toLowerCase().includes(q) ||
            (p.brand?.toLowerCase().includes(q) ?? false),
        );
      }
      return products;
    },
    enabled: !isFetching,
  });
}

export function useProduct(id: string) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<Product | undefined>({
    queryKey: ["product", id],
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 10,
    refetchOnWindowFocus: false,
    queryFn: async () => {
      if (actor) {
        try {
          const p = await actor.getProduct(BigInt(String(id)));
          if (p) {
            return {
              id: String(p.id),
              name: p.name,
              description: p.description,
              price: Number(p.price) / 100,
              category: p.category,
              imageUrl: p.imageUrls[0] ?? "/assets/images/placeholder.svg",
              images: p.imageUrls,
              stock: Number(p.stock),
              rating: p.rating,
              reviewCount: 0,
              brand: p.brand,
              condition: p.condition,
              mediaUrls: p.mediaUrls,
              isFeatured: p.isFeatured,
              published: p.published,
            };
          }
        } catch {
          // fall through to mock
        }
      }
      return MOCK_PRODUCTS.find((p) => p.id === id);
    },
    enabled: !!id && !isFetching,
  });
}

export function useCart() {
  const { actor, isFetching } = useActor(createActor);
  const setCartCount = useStore((s) => s.setCartCount);
  return useQuery<CartItemResolved[]>({
    queryKey: ["cart"],
    staleTime: 1000 * 10,
    gcTime: 1000 * 60 * 2,
    refetchOnWindowFocus: false,
    queryFn: async () => {
      if (actor) {
        try {
          const items = await actor.getCart();
          // Backend CartItemResolved fields (exact): productId (bigint), productName (string),
          // stock (bigint), imageUrl (string), quantity (bigint), category (string),
          // brand? (string), price (bigint, cents), subtotal (bigint, cents), condition? (string)
          const resolved = items.map((item) => {
            const productId = String(item.productId);
            const unitPrice = Number(item.price) / 100;
            const qty = Number(item.quantity);
            return {
              productId,
              quantity: qty,
              product: {
                id: productId,
                name: item.productName,
                description: "",
                price: unitPrice,
                category: item.category || "",
                imageUrl: item.imageUrl || "/assets/images/placeholder.svg",
                stock: Number(item.stock),
                rating: 0,
                reviewCount: 0,
                brand: item.brand,
                condition: item.condition,
              },
              subtotal: Number(item.subtotal) / 100,
            };
          });
          const totalQty = resolved.reduce((n, i) => n + i.quantity, 0);
          setCartCount(totalQty);
          return resolved;
        } catch (err) {
          console.error("[useCart] backend error:", err);
          // fall through to mock
        }
      }
      const totalQty = MOCK_CART.reduce((n, i) => n + i.quantity, 0);
      setCartCount(totalQty);
      return MOCK_CART;
    },
    enabled: !isFetching,
  });
}

export function useWishlist() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<Product[]>({
    queryKey: ["wishlist"],
    staleTime: 1000 * 30,
    gcTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
    queryFn: async () => {
      if (actor) {
        try {
          const items = await actor.getWishlist();
          return items.map((p) => ({
            id: String(p.id),
            name: p.name,
            description: p.description,
            price: Number(p.price) / 100,
            category: p.category,
            imageUrl: p.imageUrls[0] ?? "/assets/images/placeholder.svg",
            images: p.imageUrls,
            stock: Number(p.stock),
            rating: p.rating,
            reviewCount: 0,
          }));
        } catch {
          // fall through to mock
        }
      }
      return MOCK_WISHLIST;
    },
    enabled: !isFetching,
  });
}

export function useOrders() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<Order[]>({
    queryKey: ["orders"],
    staleTime: 1000 * 30,
    gcTime: 1000 * 60 * 2,
    refetchOnWindowFocus: false,
    queryFn: async () => {
      if (actor) {
        try {
          const orders = await actor.getOrders();
          return orders.map((o) => ({
            id: String(o.id),
            userId: o.userId.toText(),
            items: o.items.map((i) => ({
              productId: String(i.productId),
              productName: i.productName,
              price: Number(i.price) / 100,
              quantity: Number(i.quantity),
              imageUrl: i.imageUrl,
            })),
            totalAmount: Number(o.total) / 100,
            status: o.status as Order["status"],
            shippingAddress: {
              id: "0",
              fullName: o.shippingAddress.name,
              addressLine1: o.shippingAddress.street,
              city: o.shippingAddress.city,
              state: o.shippingAddress.state,
              postalCode: o.shippingAddress.zip,
              country: o.shippingAddress.country,
              phone: "",
            },
            paymentMethod: "stripe",
            paymentStatus: "paid" as const,
            couponCode: o.couponCode,
            discountAmount: Number(o.discount) / 100,
            createdAt: new Date(Number(o.createdAt) / 1_000_000).toISOString(),
            trackingNumber: o.trackingNumber,
          }));
        } catch {
          // fall through to mock
        }
      }
      return MOCK_ORDERS;
    },
    enabled: !isFetching,
  });
}

export function useOrderById(id: string) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<Order | undefined>({
    queryKey: ["order", id],
    staleTime: 1000 * 30,
    gcTime: 1000 * 60 * 2,
    refetchOnWindowFocus: false,
    queryFn: async () => {
      if (actor) {
        try {
          const o = await actor.getOrderById(BigInt(id));
          if (o) {
            return {
              id: String(o.id),
              userId: o.userId.toText(),
              items: o.items.map((i) => ({
                productId: String(i.productId),
                productName: i.productName,
                price: Number(i.price) / 100,
                quantity: Number(i.quantity),
                imageUrl: i.imageUrl,
              })),
              totalAmount: Number(o.total) / 100,
              status: o.status as Order["status"],
              shippingAddress: {
                id: "0",
                fullName: o.shippingAddress.name,
                addressLine1: o.shippingAddress.street,
                city: o.shippingAddress.city,
                state: o.shippingAddress.state,
                postalCode: o.shippingAddress.zip,
                country: o.shippingAddress.country,
                phone: "",
              },
              paymentMethod: "stripe",
              paymentStatus: "paid" as const,
              couponCode: o.couponCode,
              discountAmount: Number(o.discount) / 100,
              createdAt: new Date(
                Number(o.createdAt) / 1_000_000,
              ).toISOString(),
              trackingNumber: o.trackingNumber,
            };
          }
        } catch {
          // fall through to mock
        }
      }
      return MOCK_ORDERS.find((o) => o.id === id);
    },
    enabled: !!id && !isFetching,
  });
}

export function useCategories() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<Category[]>({
    queryKey: ["categories"],
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 10,
    refetchOnWindowFocus: false,
    queryFn: async () => {
      if (actor) {
        try {
          const cats = await actor.getCategories();
          return cats.map((c) => ({ id: c.id, name: c.name, slug: c.id }));
        } catch {
          // fall through to mock
        }
      }
      return MOCK_CATEGORIES;
    },
    enabled: !isFetching,
  });
}

export function useAddresses() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<Address[]>({
    queryKey: ["addresses"],
    staleTime: 1000 * 60 * 2,
    gcTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
    queryFn: async () => {
      if (actor) {
        try {
          const addrs = await actor.getAddresses();
          return addrs.map((a) => ({
            id: String(a.id),
            fullName: a.name,
            addressLine1: a.street,
            city: a.city,
            state: a.state,
            postalCode: a.zip,
            country: a.country,
            phone: "",
            isDefault: a.isDefault,
          }));
        } catch {
          // fall through to mock
        }
      }
      return MOCK_ADDRESSES;
    },
    enabled: !isFetching,
  });
}

export function useProductReviews(productId: string) {
  return useQuery<Review[]>({
    queryKey: ["reviews", productId],
    queryFn: async () => [],
    enabled: !!productId,
  });
}

export function useUserProfile() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<UserProfile | null>({
    queryKey: ["profile"],
    queryFn: async () => {
      if (actor) {
        try {
          const p = await actor.getUserProfile();
          if (p) {
            return {
              id: p.principal.toText(),
              isEmailSubscribed: !!p.emailSubscription,
              email: p.emailSubscription ?? undefined,
              isAdmin: false,
              createdAt: new Date().toISOString(),
            };
          }
        } catch {
          // fall through
        }
      }
      return null;
    },
    enabled: !isFetching,
  });
}

// ---------------------------------------------------------------------------
// Mutation hooks
// ---------------------------------------------------------------------------

export function useAddToCart() {
  const qc = useQueryClient();
  const { actor } = useActor(createActor);
  return useMutation<void, Error, CartItem>({
    mutationFn: async (item) => {
      const productIdStr = String(item.productId);
      const qty = Math.max(1, Number(item.quantity));
      if (actor) {
        try {
          const productIdBig = BigInt(productIdStr);
          const quantityBig = BigInt(qty);
          await actor.addToCart(productIdBig, quantityBig);
        } catch (err) {
          console.error("[addToCart] backend error:", err);
          // If the error is an auth/anonymous rejection, fall back silently to in-memory cart
          const errMsg = err instanceof Error ? err.message : String(err);
          const isAuthError =
            /anonymous|unauthorized|not authorized|login|sign in/i.test(errMsg);
          if (isAuthError) {
            const product = MOCK_PRODUCTS.find((p) => p.id === productIdStr);
            const existing = MOCK_CART.find(
              (c) => c.productId === productIdStr,
            );
            if (existing) {
              MOCK_CART = MOCK_CART.map((c) =>
                c.productId === productIdStr
                  ? {
                      ...c,
                      quantity: c.quantity + qty,
                      subtotal: (c.quantity + qty) * c.product.price,
                    }
                  : c,
              );
            } else if (product) {
              MOCK_CART = [
                ...MOCK_CART,
                {
                  productId: productIdStr,
                  quantity: qty,
                  product,
                  subtotal: qty * product.price,
                },
              ];
            }
            saveMockCart(MOCK_CART);
            return; // no throw — cart item added to local mock
          }
          throw err instanceof Error ? err : new Error("Failed to add to cart");
        }
      } else {
        const existing = MOCK_CART.find((c) => c.productId === productIdStr);
        const product = MOCK_PRODUCTS.find((p) => p.id === productIdStr);
        if (existing) {
          MOCK_CART = MOCK_CART.map((c) =>
            c.productId === productIdStr
              ? {
                  ...c,
                  quantity: c.quantity + qty,
                  subtotal: (c.quantity + qty) * c.product.price,
                }
              : c,
          );
        } else if (product) {
          MOCK_CART = [
            ...MOCK_CART,
            {
              productId: productIdStr,
              quantity: qty,
              product,
              subtotal: qty * product.price,
            },
          ];
        }
        saveMockCart(MOCK_CART);
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["cart"] }),
  });
}

export function useRemoveFromCart() {
  const qc = useQueryClient();
  const { actor } = useActor(createActor);
  return useMutation<void, Error, string>({
    mutationFn: async (productId) => {
      if (actor) {
        await actor.removeFromCart(BigInt(productId));
      } else {
        MOCK_CART = MOCK_CART.filter((c) => c.productId !== productId);
        saveMockCart(MOCK_CART);
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["cart"] }),
  });
}

export function useUpdateCartItem() {
  const qc = useQueryClient();
  const { actor } = useActor(createActor);
  return useMutation<void, Error, CartItem>({
    mutationFn: async (item) => {
      if (actor) {
        await actor.updateCartItem(
          BigInt(item.productId),
          BigInt(item.quantity),
        );
      } else {
        MOCK_CART = MOCK_CART.map((c) =>
          c.productId === item.productId
            ? {
                ...c,
                quantity: item.quantity,
                subtotal: item.quantity * c.product.price,
              }
            : c,
        );
        saveMockCart(MOCK_CART);
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["cart"] }),
  });
}

export function useClearCart() {
  const qc = useQueryClient();
  const { actor } = useActor(createActor);
  return useMutation<void, Error, void>({
    mutationFn: async () => {
      if (actor) {
        await actor.clearCart();
      } else {
        MOCK_CART = [];
        saveMockCart(MOCK_CART);
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["cart"] }),
  });
}

export function useAddToWishlist() {
  const qc = useQueryClient();
  const { actor } = useActor(createActor);
  return useMutation<void, Error, string>({
    mutationFn: async (productId) => {
      if (actor) {
        await actor.addToWishlist(BigInt(productId));
      } else {
        const product = MOCK_PRODUCTS.find((p) => p.id === productId);
        if (product && !MOCK_WISHLIST.find((p) => p.id === productId)) {
          MOCK_WISHLIST = [...MOCK_WISHLIST, product];
        }
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["wishlist"] }),
  });
}

export function useRemoveFromWishlist() {
  const qc = useQueryClient();
  const { actor } = useActor(createActor);
  return useMutation<void, Error, string>({
    mutationFn: async (productId) => {
      if (actor) {
        await actor.removeFromWishlist(BigInt(productId));
      } else {
        MOCK_WISHLIST = MOCK_WISHLIST.filter((p) => p.id !== productId);
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["wishlist"] }),
  });
}

export function useCreateOrder() {
  const qc = useQueryClient();
  const { actor } = useActor(createActor);
  return useMutation<Order, Error, CreateOrderInput>({
    mutationFn: async (input) => {
      if (!actor) throw new Error("Backend not connected");
      // Use explicit shippingAddress if provided, otherwise fall back to MOCK_ADDRESSES
      const addr =
        input.shippingAddress ??
        MOCK_ADDRESSES.find((a) => a.id === input.shippingAddressId);
      const o = await actor.createOrder({
        items: input.items.map((i) => ({
          productId: BigInt(i.productId),
          quantity: BigInt(i.quantity),
        })),
        shippingMethod: "standard",
        shippingAddress: {
          name: addr?.fullName ?? "",
          street: addr?.addressLine1 ?? "",
          city: addr?.city ?? "",
          state: addr?.state ?? "",
          zip: addr?.postalCode ?? "",
          country: addr?.country ?? "",
          phone: addr?.phone ?? "",
          email: addr?.email ?? "",
        },
        couponCode: input.couponCode,
      });
      return {
        id: String(o.id),
        userId: o.userId.toText(),
        items: o.items.map((i) => ({
          productId: String(i.productId),
          productName: i.productName,
          price: Number(i.price) / 100,
          quantity: Number(i.quantity),
          imageUrl: i.imageUrl,
        })),
        totalAmount: Number(o.total) / 100,
        status: o.status as Order["status"],
        shippingAddress: {
          id: "0",
          fullName: o.shippingAddress.name,
          addressLine1: o.shippingAddress.street,
          city: o.shippingAddress.city,
          state: o.shippingAddress.state,
          postalCode: o.shippingAddress.zip,
          country: o.shippingAddress.country,
          phone: "",
        },
        paymentMethod: "stripe",
        paymentStatus: "paid" as const,
        couponCode: o.couponCode,
        discountAmount: Number(o.discount) / 100,
        createdAt: new Date(Number(o.createdAt) / 1_000_000).toISOString(),
        trackingNumber: o.trackingNumber,
      };
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["orders"] }),
  });
}

export function useSaveAddress() {
  const qc = useQueryClient();
  const { actor } = useActor(createActor);
  return useMutation<
    Address,
    Error,
    Omit<Address, "id" | "phone"> & { phone?: string }
  >({
    mutationFn: async (addr) => {
      if (actor) {
        const saved = await actor.saveAddress({
          name: addr.fullName,
          street: addr.addressLine1,
          city: addr.city,
          state: addr.state,
          zip: addr.postalCode,
          country: addr.country,
          isDefault: addr.isDefault ?? false,
        });
        return {
          id: String(saved.id),
          fullName: saved.name,
          addressLine1: saved.street,
          city: saved.city,
          state: saved.state,
          postalCode: saved.zip,
          country: saved.country,
          phone: addr.phone ?? "",
          isDefault: saved.isDefault,
        };
      }
      const newAddr: Address = {
        ...addr,
        id: `local-${Date.now()}`,
        phone: addr.phone ?? "",
      };
      MOCK_ADDRESSES = [...MOCK_ADDRESSES, newAddr];
      return newAddr;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["addresses"] }),
  });
}

export function useDeleteAddress() {
  const qc = useQueryClient();
  const { actor } = useActor(createActor);
  return useMutation<void, Error, string>({
    mutationFn: async (id) => {
      if (actor) {
        await actor.deleteAddress(BigInt(id));
      } else {
        MOCK_ADDRESSES = MOCK_ADDRESSES.filter((a) => a.id !== id);
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["addresses"] }),
  });
}

export function useValidateCoupon() {
  const { actor } = useActor(createActor);
  return useMutation<Coupon, Error, { code: string; orderAmount: number }>({
    mutationFn: async (input) => {
      if (actor) {
        const result = await actor.validateCoupon(
          input.code,
          BigInt(Math.round(input.orderAmount * 100)),
        );
        if (!result.valid) throw new Error(result.message || "Invalid coupon");
        return {
          id: input.code,
          code: input.code,
          discountType: Number(result.discount) > 0 ? "fixed" : "percentage",
          discountValue: Number(result.discount) / 100,
          usedCount: 0,
          isActive: true,
        };
      }
      throw new Error("Invalid coupon");
    },
  });
}

export function useUpdateEmailSubscription() {
  const qc = useQueryClient();
  const { actor } = useActor(createActor);
  return useMutation<void, Error, { email: string; subscribed: boolean }>({
    mutationFn: async (input) => {
      if (actor) {
        await actor.updateEmailSubscription(
          input.subscribed ? input.email : null,
        );
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["profile"] }),
  });
}

export function useAddReview() {
  const qc = useQueryClient();
  const { actor } = useActor(createActor);
  return useMutation<
    Review,
    Error,
    Omit<Review, "id" | "createdAt" | "userId" | "userName">
  >({
    mutationFn: async (review) => {
      if (!actor) throw new Error("Backend not connected");
      await actor.addReview(
        BigInt(review.productId),
        BigInt(Math.round(review.rating)),
        review.body,
      );
      return {
        ...review,
        id: `local-${Date.now()}`,
        userId: "",
        userName: "You",
        createdAt: new Date().toISOString(),
      };
    },
    onSuccess: (_, vars) =>
      qc.invalidateQueries({ queryKey: ["reviews", vars.productId] }),
  });
}

// ---------------------------------------------------------------------------
// Email auth mutation hooks
// ---------------------------------------------------------------------------

export function useSignupInitiate() {
  const { actor } = useActor(createActor);
  return useMutation<
    { otp: string },
    Error,
    { email: string; password: string }
  >({
    mutationFn: async ({ email, password }) => {
      if (!actor) return { otp: "123456" };
      try {
        const result = await actor.signupInitiate(email, password);
        // Handle both Candid variant styles
        const r = result as Record<string, unknown>;
        if (r.err !== undefined) throw new Error(String(r.err));
        if (r.ok !== undefined) return r.ok as { otp: string };
        return result as unknown as { otp: string };
      } catch (e) {
        if (e instanceof Error) throw e;
        throw new Error("Signup failed");
      }
    },
  });
}

export function useSignupVerify() {
  const { actor } = useActor(createActor);
  return useMutation<string, Error, { email: string; otp: string }>({
    mutationFn: async ({ email, otp }) => {
      if (!actor) return "mock-session-token";
      try {
        const result = await actor.signupVerify(email, otp);
        const r = result as Record<string, unknown>;
        if (r.err !== undefined) throw new Error(String(r.err));
        if (r.ok !== undefined) return String(r.ok);
        return String(result);
      } catch (e) {
        if (e instanceof Error) throw e;
        throw new Error("Verification failed");
      }
    },
  });
}

export function useLoginEmail() {
  const { actor } = useActor(createActor);
  return useMutation<string, Error, { email: string; password: string }>({
    mutationFn: async ({ email, password }) => {
      if (!actor) return "mock-session-token";
      try {
        const result = await actor.loginEmail(email, password);
        const r = result as Record<string, unknown>;
        if (r.err !== undefined) throw new Error(String(r.err));
        if (r.ok !== undefined) return String(r.ok);
        return String(result);
      } catch (e) {
        if (e instanceof Error) throw e;
        throw new Error("Login failed");
      }
    },
  });
}

export function useCheckEmailRegistered() {
  const { actor } = useActor(createActor);
  return useMutation<boolean, Error, string>({
    mutationFn: async (email) => {
      if (!actor) throw new Error("Backend not connected");
      return actor.checkEmailRegistered(email);
    },
  });
}

// ---------------------------------------------------------------------------
// Admin mutation hooks
// ---------------------------------------------------------------------------

export function useVerifyAdminPin() {
  const { actor } = useActor(createActor);
  return useMutation<boolean, Error, string>({
    mutationFn: async (pin) => {
      if (!actor) throw new Error("Backend not connected");
      const result = await actor.verifyAdminPin(pin);
      if (result.__kind__ === "err")
        throw new Error(result.err || "Invalid PIN");
      return true;
    },
  });
}

/**
 * Calls the backend verifyAdminCredentials method.
 * On success returns the session token; throws on bad credentials.
 * Only ALOK's credentials are stored in the backend — no multi-admin creation.
 */
export function useVerifyAdminCredentials() {
  const { actor } = useActor(createActor);
  return useMutation<string, Error, { username: string; password: string }>({
    mutationFn: async ({ username, password }) => {
      if (!actor) throw new Error("Backend not connected");
      const result = await actor.verifyAdminCredentials(username, password);
      // Candid variant: { __kind__: "ok", ok: string } | { __kind__: "err", err: string }
      if (result.__kind__ === "err")
        throw new Error(result.err || "Invalid credentials");
      return result.ok;
    },
  });
}

export function useGetAdminSessionToken() {
  const { actor } = useActor(createActor);
  return useMutation<string, Error, void>({
    mutationFn: async () => {
      if (!actor) throw new Error("Backend not connected");
      const result = await actor.getAdminSessionToken();
      if (result && typeof result === "object" && "ok" in result) {
        return (result as { ok: string }).ok;
      }
      if (typeof result === "string") return result;
      throw new Error("Failed to get admin session token");
    },
  });
}

// Raw backend category type (matches Motoko canister response — Category from backend.d.ts)
export interface BackendCategory {
  id: bigint; // CategoryId = bigint
  name: string;
  description: string;
  imageUrl?: string;
  parentId?: bigint; // CategoryId = bigint
  createdAt: bigint;
}

export function useAdminListCategories() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<BackendCategory[] | null>({
    queryKey: ["admin", "categories"],
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 10,
    refetchOnWindowFocus: false,
    queryFn: async (): Promise<BackendCategory[] | null> => {
      if (!actor) return null;
      try {
        const raw = await actor.listCategories();
        return raw as BackendCategory[];
      } catch {
        return null;
      }
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAdminCreateCategory() {
  const qc = useQueryClient();
  const { actor } = useActor(createActor);
  return useMutation<
    void,
    Error,
    { name: string; description: string; parentId?: bigint; imageUrl?: string }
  >({
    mutationFn: async (input) => {
      if (!actor) throw new Error("Backend not connected");
      await actor.createCategory({
        name: input.name,
        description: input.description,
        parentId: input.parentId,
        imageUrl: input.imageUrl,
      });
    },
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["admin", "categories"] }),
  });
}

export function useAdminUpdateCategory() {
  const qc = useQueryClient();
  const { actor } = useActor(createActor);
  return useMutation<
    void,
    Error,
    {
      id: bigint;
      name: string;
      description: string;
      parentId?: bigint;
      imageUrl?: string;
    }
  >({
    mutationFn: async (input) => {
      if (!actor) throw new Error("Backend not connected");
      await actor.updateCategory(input.id, {
        name: input.name,
        description: input.description,
        parentId: input.parentId,
        imageUrl: input.imageUrl,
      });
    },
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["admin", "categories"] }),
  });
}

export function useAdminDeleteCategory() {
  const qc = useQueryClient();
  const { actor } = useActor(createActor);
  return useMutation<void, Error, bigint>({
    mutationFn: async (id) => {
      if (!actor) throw new Error("Backend not connected");
      await actor.deleteCategory(id);
    },
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["admin", "categories"] }),
  });
}

// ---------------------------------------------------------------------------
// Admin Product CRUD hooks
// ---------------------------------------------------------------------------

export interface AdminProductInput {
  name: string;
  description: string;
  price: number; // dollars — hook converts to cents BigInt before calling backend
  category: string;
  stock: number;
  imageUrls: string[];
  mediaUrls: string[];
  condition: string; // new | like_new | refurbished | used
  isFeatured: boolean;
  brand?: string;
  published?: boolean;
}

export function useCreateProduct() {
  const qc = useQueryClient();
  const { actor } = useActor(createActor);
  return useMutation<void, Error, AdminProductInput>({
    mutationFn: async (input) => {
      if (!actor) throw new Error("Backend not connected");
      await actor.createProduct({
        name: input.name,
        description: input.description,
        price: BigInt(Math.round(input.price * 100)),
        category: input.category,
        stock: BigInt(Math.round(input.stock)),
        imageUrls: input.imageUrls.filter(Boolean),
        mediaUrls: input.mediaUrls.filter(Boolean),
        condition: input.condition || "new",
        isFeatured: input.isFeatured ?? false,
        published: input.published ?? true,
        brand: input.brand || undefined,
      });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["products"] });
      qc.invalidateQueries({ queryKey: ["admin", "products"] });
    },
  });
}

export function useUpdateProduct() {
  const qc = useQueryClient();
  const { actor } = useActor(createActor);
  return useMutation<void, Error, { id: string } & AdminProductInput>({
    mutationFn: async (input) => {
      if (!actor) throw new Error("Backend not connected");
      await actor.updateProduct(BigInt(String(input.id)), {
        name: input.name,
        description: input.description,
        price: BigInt(Math.round(input.price * 100)),
        category: input.category,
        stock: BigInt(Math.round(input.stock)),
        imageUrls: input.imageUrls.filter(Boolean),
        mediaUrls: input.mediaUrls.filter(Boolean),
        condition: input.condition || "new",
        isFeatured: input.isFeatured ?? false,
        published: input.published ?? true,
        brand: input.brand || undefined,
      });
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ["products"] });
      qc.invalidateQueries({ queryKey: ["product", vars.id] });
      qc.invalidateQueries({ queryKey: ["admin", "products"] });
    },
  });
}

export function useDeleteProduct() {
  const qc = useQueryClient();
  const { actor } = useActor(createActor);
  return useMutation<void, Error, string>({
    mutationFn: async (id) => {
      if (!actor) throw new Error("Backend not connected");
      await actor.deleteProduct(BigInt(id));
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["products"] }),
  });
}

// ---------------------------------------------------------------------------
// Admin Coupon hooks
// ---------------------------------------------------------------------------

export function useAdminGetCoupons() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["admin", "coupons"],
    staleTime: 1000 * 60 * 2,
    gcTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
    queryFn: async () => {
      if (!actor) return [];
      try {
        return await actor.getCoupons();
      } catch {
        return [];
      }
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAdminCreateCoupon() {
  const qc = useQueryClient();
  const { actor } = useActor(createActor);
  return useMutation<
    void,
    Error,
    {
      code: string;
      discountType: "percentage" | "fixed";
      discountValue: number;
      minPurchase: number;
      expiresAt: number; // ms timestamp (0 = no expiry)
      maxUses: number;
    }
  >({
    mutationFn: async (input) => {
      if (!actor) throw new Error("Backend not connected");
      // Import the enum at call time to get the correct variant value
      const backendModule = await import("@/backend");
      const discountTypeValue =
        input.discountType === "percentage"
          ? backendModule.DiscountType.percentage
          : backendModule.DiscountType.fixed;
      await actor.createCoupon({
        code: input.code,
        discountType: discountTypeValue,
        discountValue: BigInt(Math.round(input.discountValue * 100)),
        minPurchase: BigInt(Math.round(input.minPurchase * 100)),
        expiresAt: BigInt(input.expiresAt * 1_000_000), // ms to ns
        usageLimit: BigInt(input.maxUses),
      });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "coupons"] }),
  });
}

export function useAdminDeleteCoupon() {
  const qc = useQueryClient();
  const { actor } = useActor(createActor);
  return useMutation<void, Error, string>({
    mutationFn: async (code) => {
      if (!actor) throw new Error("Backend not connected");
      await actor.deleteCoupon(code);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "coupons"] }),
  });
}

// ---------------------------------------------------------------------------
// Admin Site Settings + Payment Config hooks
// ---------------------------------------------------------------------------

export interface SiteSettingsForm {
  siteName: string;
  siteDescription: string;
  contactEmail: string;
  contactPhone: string;
  businessAddress: string;
  twitter: string;
  instagram: string;
  facebook: string;
}

export function useGetSiteSettings() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<SiteSettingsForm | null>({
    queryKey: ["admin", "siteSettings"],
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 10,
    refetchOnWindowFocus: false,
    queryFn: async () => {
      if (!actor) return null;
      try {
        const s = await actor.getSiteSettings();
        return {
          siteName: s.siteName,
          siteDescription: s.siteDescription,
          contactEmail: s.contactEmail,
          contactPhone: s.contactPhone,
          businessAddress: s.businessAddress,
          twitter: s.socialLinks.twitter ?? "",
          instagram: s.socialLinks.instagram ?? "",
          facebook: s.socialLinks.facebook ?? "",
        };
      } catch {
        return null;
      }
    },
    enabled: !!actor && !isFetching,
  });
}

export function useUpdateSiteSettings() {
  const qc = useQueryClient();
  const { actor } = useActor(createActor);
  return useMutation<void, Error, SiteSettingsForm>({
    mutationFn: async (input) => {
      if (!actor) throw new Error("Backend not connected");
      const result = await actor.updateSiteSettings({
        siteName: input.siteName.trim() || undefined,
        siteDescription: input.siteDescription.trim() || undefined,
        contactEmail: input.contactEmail.trim() || undefined,
        contactPhone: input.contactPhone.trim() || undefined,
        businessAddress: input.businessAddress.trim() || undefined,
        socialLinks: {
          twitter: input.twitter.trim() || undefined,
          instagram: input.instagram.trim() || undefined,
          facebook: input.facebook.trim() || undefined,
        },
      });
      // Result is { __kind__: "ok", ok: SiteSettings } | { __kind__: "err", err: string }
      const r = result as Record<string, unknown>;
      if (r.__kind__ === "err") throw new Error(String(r.err));
    },
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["admin", "siteSettings"] }),
  });
}

export interface PaymentConfigForm {
  razorpayKeyId: string;
  razorpayKeySecret: string;
  webhookSecret: string;
  enableUpi: boolean;
  enableBankTransfer: boolean;
  enableCard: boolean;
  isLive: boolean;
}

export function useGetPaymentConfig() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<PaymentConfigForm | null>({
    queryKey: ["admin", "paymentConfig"],
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 10,
    refetchOnWindowFocus: false,
    queryFn: async () => {
      if (!actor) return null;
      try {
        const c = await actor.getPaymentConfig();
        if (!c) return null;
        return {
          razorpayKeyId: c.razorpayKeyId,
          razorpayKeySecret: c.razorpayKeySecret,
          webhookSecret: c.webhookSecret,
          enableUpi: c.enableUpi,
          enableBankTransfer: c.enableBankTransfer,
          enableCard: c.enableCard,
          isLive: c.isLive,
        };
      } catch {
        return null;
      }
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSetPaymentConfig() {
  const qc = useQueryClient();
  const { actor } = useActor(createActor);
  return useMutation<void, Error, PaymentConfigForm>({
    mutationFn: async (input) => {
      if (!actor) throw new Error("Backend not connected");
      const result = await actor.setPaymentConfig({
        razorpayKeyId: input.razorpayKeyId,
        razorpayKeySecret: input.razorpayKeySecret,
        webhookSecret: input.webhookSecret,
        enableUpi: input.enableUpi,
        enableBankTransfer: input.enableBankTransfer,
        enableCard: input.enableCard,
        isLive: input.isLive,
      });
      const pr = result as Record<string, unknown>;
      if (pr.err !== undefined) throw new Error(String(pr.err));
    },
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["admin", "paymentConfig"] }),
  });
}

// ---------------------------------------------------------------------------
// Public Payment Config (for checkout — no secret keys exposed)
// ---------------------------------------------------------------------------

export interface PublicPaymentConfig {
  razorpayKeyId: string;
  enableUpi: boolean;
  enableBankTransfer: boolean;
  enableCard: boolean;
  isLive: boolean;
}

export function useGetPublicPaymentConfig() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<PublicPaymentConfig | null>({
    queryKey: ["publicPaymentConfig"],
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 10,
    refetchOnWindowFocus: false,
    queryFn: async () => {
      if (!actor) return null;
      try {
        const c = await actor.getPublicPaymentConfig();
        // getPublicPaymentConfig returns only public flags — no secret keys exposed
        return {
          razorpayKeyId: "", // keyId not available from public endpoint by design
          enableUpi: c.enableUpi,
          enableBankTransfer: c.enableBankTransfer,
          enableCard: c.enableCard,
          isLive: c.isLive,
        };
      } catch {
        return null;
      }
    },
    enabled: !!actor && !isFetching,
  });
}

export interface RazorpayOrderResult {
  razorpayOrderId: string;
  amount: bigint;
  currency: string;
}

export function useCreateRazorpayOrder() {
  const { actor } = useActor(createActor);
  return useMutation<
    RazorpayOrderResult,
    Error,
    { amount: bigint; currency: string; orderId: string }
  >({
    mutationFn: async (input) => {
      if (!actor) throw new Error("Backend not connected");
      const result = await actor.createRazorpayOrder(
        input.amount,
        input.currency,
        input.orderId,
      );
      const rr = result as Record<string, unknown>;
      if (rr.err !== undefined) throw new Error(String(rr.err));
      const ok = (rr.ok ?? result) as {
        razorpayOrderId: string;
        amount: bigint;
        currency: string;
      };
      return {
        razorpayOrderId: ok.razorpayOrderId,
        amount: ok.amount,
        currency: ok.currency,
      };
    },
  });
}

export function useVerifyRazorpayPayment() {
  const { actor } = useActor(createActor);
  return useMutation<
    void,
    Error,
    {
      razorpayOrderId: string;
      razorpayPaymentId: string;
      razorpaySignature: string;
    }
  >({
    mutationFn: async (input) => {
      if (!actor) throw new Error("Backend not connected");
      const result = await actor.verifyRazorpayPayment(
        input.razorpayOrderId,
        input.razorpayPaymentId,
        input.razorpaySignature,
      );
      const vr = result as Record<string, unknown>;
      if (vr.err !== undefined) throw new Error(String(vr.err));
    },
  });
}

// ---------------------------------------------------------------------------
// Invoice hooks
// ---------------------------------------------------------------------------

export function useGetInvoiceByOrderId(orderId: string) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<Invoice | null>({
    queryKey: ["invoice", "byOrder", orderId],
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 10,
    refetchOnWindowFocus: false,
    queryFn: async () => {
      if (!actor) return null;
      try {
        const inv = await actor.getInvoiceByOrderId(orderId);
        if (!inv) return null;
        return inv as unknown as Invoice;
      } catch {
        return null;
      }
    },
    enabled: !!actor && !isFetching && !!orderId,
  });
}

export function useGetAllInvoices() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<Invoice[]>({
    queryKey: ["admin", "invoices"],
    staleTime: 1000 * 30,
    gcTime: 1000 * 60 * 2,
    refetchOnWindowFocus: false,
    queryFn: async () => {
      if (!actor) return [];
      try {
        const invoices = await actor.getAllInvoices();
        return invoices as unknown as Invoice[];
      } catch {
        return [];
      }
    },
    enabled: !!actor && !isFetching,
  });
}

// Admin orders (all orders, status update)
// Admin-only product listing (includes unpublished products)
export function useAdminListProducts() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<Product[]>({
    queryKey: ["admin", "products"],
    staleTime: 1000 * 60 * 2,
    gcTime: 1000 * 60 * 10,
    refetchOnWindowFocus: false,
    queryFn: async () => {
      if (!actor) return [];
      try {
        // getAllProductsAdmin returns all products including unpublished ones
        const results = await actor.getAllProductsAdmin();
        return results.map((p) => ({
          id: String(p.id),
          name: p.name,
          description: p.description,
          price: Number(p.price) / 100,
          category: p.category,
          imageUrl: p.imageUrls[0] ?? "/assets/images/placeholder.svg",
          images: p.imageUrls,
          stock: Number(p.stock),
          rating: p.rating,
          reviewCount: 0,
          brand: p.brand,
          isFeatured: p.isFeatured,
          condition: p.condition,
          published: p.published,
        }));
      } catch {
        return [];
      }
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAdminGetAllOrders() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<Order[]>({
    queryKey: ["admin", "orders"],
    staleTime: 1000 * 30,
    gcTime: 1000 * 60 * 2,
    refetchOnWindowFocus: false,
    queryFn: async () => {
      if (!actor) return [];
      try {
        const orders = await actor.getAllOrders();
        return orders.map((o) => ({
          id: String(o.id),
          userId: o.userId.toText(),
          items: o.items.map((i) => ({
            productId: String(i.productId),
            productName: i.productName,
            price: Number(i.price) / 100,
            quantity: Number(i.quantity),
            imageUrl: i.imageUrl,
          })),
          totalAmount: Number(o.total) / 100,
          status: o.status as Order["status"],
          shippingAddress: {
            id: "0",
            fullName: o.shippingAddress.name,
            addressLine1: o.shippingAddress.street,
            city: o.shippingAddress.city,
            state: o.shippingAddress.state,
            postalCode: o.shippingAddress.zip,
            country: o.shippingAddress.country,
            phone: "",
          },
          paymentMethod: "razorpay",
          paymentStatus: "paid" as const,
          couponCode: o.couponCode,
          discountAmount: Number(o.discount) / 100,
          createdAt: new Date(Number(o.createdAt) / 1_000_000).toISOString(),
          trackingNumber: o.trackingNumber,
        }));
      } catch {
        return [];
      }
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAdminUpdateOrderStatus() {
  const qc = useQueryClient();
  const { actor } = useActor(createActor);
  return useMutation<
    void,
    Error,
    { id: string; status: string; trackingNumber?: string }
  >({
    mutationFn: async (input) => {
      if (!actor) throw new Error("Backend not connected");
      // Import the enum to pass the correct Motoko variant value
      const { OrderStatus } = await import("@/backend");
      const statusVariants: Record<
        string,
        (typeof OrderStatus)[keyof typeof OrderStatus]
      > = {
        pending: OrderStatus.pending,
        processing: OrderStatus.processing,
        shipped: OrderStatus.shipped,
        delivered: OrderStatus.delivered,
        cancelled: OrderStatus.cancelled,
      };
      const variant = statusVariants[input.status];
      if (variant === undefined)
        throw new Error(`Unknown status: ${input.status}`);
      await actor.updateOrderStatus(
        BigInt(String(input.id)),
        variant,
        input.trackingNumber !== undefined && input.trackingNumber !== ""
          ? input.trackingNumber
          : null,
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "orders"] });
      qc.invalidateQueries({ queryKey: ["orders"] });
    },
  });
}
