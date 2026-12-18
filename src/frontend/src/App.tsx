import { Layout } from "@/components/layout/Layout";
import { Skeleton } from "@/components/ui/skeleton";
import { useStore } from "@/store/useStore";
import { isAdminSessionValid } from "@/utils/auth";
const AdminInvoices = lazy(() => import("@/pages/admin/AdminInvoices"));
import {
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
  useNavigate,
} from "@tanstack/react-router";
import { ThemeProvider } from "next-themes";
import { type ReactNode, Suspense, lazy, useEffect } from "react";

// ---------------------------------------------------------------------------
// Lazy-loaded pages
// ---------------------------------------------------------------------------
const HomePage = lazy(() => import("@/pages/HomePage"));
const ProductsPage = lazy(() => import("@/pages/ProductsPage"));
const ProductDetailPage = lazy(() => import("@/pages/ProductDetailPage"));
const CartPage = lazy(() => import("@/pages/CartPage"));
const WishlistPage = lazy(() => import("@/pages/WishlistPage"));
const CheckoutPage = lazy(() => import("@/pages/CheckoutPage"));
const CheckoutConfirmationPage = lazy(
  () => import("@/pages/CheckoutConfirmationPage"),
);
const OrdersPage = lazy(() => import("@/pages/OrdersPage"));
const OrderDetailPage = lazy(() => import("@/pages/OrderDetailPage"));
const TrackOrderPage = lazy(() => import("@/pages/TrackOrderPage"));
const ProfilePage = lazy(() => import("@/pages/ProfilePage"));
const AdminLoginPage = lazy(() => import("@/pages/admin/AdminLoginPage"));
const AdminCategories = lazy(() => import("@/pages/admin/AdminCategories"));
const AdminDashboard = lazy(() => import("@/pages/admin/AdminDashboard"));
const AdminProducts = lazy(() => import("@/pages/admin/AdminProducts"));
const AdminProductNew = lazy(() => import("@/pages/admin/AdminProductNew"));
const AdminProductEdit = lazy(() => import("@/pages/admin/AdminProductEdit"));
const AdminOrders = lazy(() => import("@/pages/admin/AdminOrders"));
const AdminCoupons = lazy(() => import("@/pages/admin/AdminCoupons"));
const AdminSettings = lazy(() => import("@/pages/admin/AdminSettings"));
const AdminPaymentSettings = lazy(
  () => import("@/pages/admin/AdminPaymentSettings"),
);
const NotFoundPage = lazy(() => import("@/pages/NotFoundPage"));
const StaticPage = lazy(() => import("@/pages/StaticPage"));

// ---------------------------------------------------------------------------
// Page fallback
// ---------------------------------------------------------------------------
function PageLoader() {
  return (
    <div className="flex flex-col gap-4 p-8 max-w-7xl mx-auto w-full">
      <Skeleton className="h-8 w-64 rounded-lg" />
      <Skeleton className="h-4 w-full rounded" />
      <Skeleton className="h-4 w-5/6 rounded" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
        {["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8"].map((k) => (
          <Skeleton key={k} className="h-48 rounded-xl" />
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Admin route guard — silently redirects non-admins to homepage
// No "Access Denied" shown — customers should not know this route exists
// ---------------------------------------------------------------------------
function AdminRouteGuard({ children }: { children: ReactNode }) {
  const isAdminAuthenticated = useStore((s) => s.isAdminAuthenticated);
  const navigate = useNavigate();

  const hasAccess = isAdminAuthenticated || isAdminSessionValid();

  useEffect(() => {
    if (!hasAccess) {
      navigate({ to: "/", replace: true });
    }
  }, [hasAccess, navigate]);

  if (!hasAccess) return null;
  return <>{children}</>;
}

// ---------------------------------------------------------------------------
// Root layout wrapper
// ---------------------------------------------------------------------------
function RootLayout() {
  return (
    <Layout>
      <Suspense fallback={<PageLoader />}>
        <Outlet />
      </Suspense>
    </Layout>
  );
}

// ---------------------------------------------------------------------------
// Route tree
// ---------------------------------------------------------------------------
const rootRoute = createRootRoute({ component: RootLayout });

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: HomePage,
});

const productsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/products",
  component: ProductsPage,
  validateSearch: (
    search: Record<string, unknown>,
  ): { category?: string; search?: string } => ({
    category: typeof search.category === "string" ? search.category : undefined,
    search: typeof search.search === "string" ? search.search : undefined,
  }),
});

const productDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/products/$id",
  component: ProductDetailPage,
});

const cartRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/cart",
  component: CartPage,
});

const wishlistRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/wishlist",
  component: WishlistPage,
});

const checkoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/checkout",
  component: CheckoutPage,
});

const checkoutConfirmationRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/checkout/confirmation",
  component: CheckoutConfirmationPage,
  validateSearch: (
    search: Record<string, unknown>,
  ): { orderId?: string; paymentMethod?: string; paymentRef?: string } => ({
    orderId: typeof search.orderId === "string" ? search.orderId : undefined,
    paymentMethod:
      typeof search.paymentMethod === "string"
        ? search.paymentMethod
        : undefined,
    paymentRef:
      typeof search.paymentRef === "string" ? search.paymentRef : undefined,
  }),
});

const ordersRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/orders",
  component: OrdersPage,
});

const orderDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/orders/$id",
  component: OrderDetailPage,
});

const trackOrderRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/track-order",
  component: TrackOrderPage,
});

const profileRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/profile",
  component: ProfilePage,
});

// Guarded admin page wrappers
function GuardedAdminDashboard() {
  return (
    <AdminRouteGuard>
      <AdminDashboard />
    </AdminRouteGuard>
  );
}
function GuardedAdminProducts() {
  return (
    <AdminRouteGuard>
      <AdminProducts />
    </AdminRouteGuard>
  );
}
function GuardedAdminProductNew() {
  return (
    <AdminRouteGuard>
      <AdminProductNew />
    </AdminRouteGuard>
  );
}
function GuardedAdminProductEdit() {
  return (
    <AdminRouteGuard>
      <AdminProductEdit />
    </AdminRouteGuard>
  );
}
function GuardedAdminOrders() {
  return (
    <AdminRouteGuard>
      <AdminOrders />
    </AdminRouteGuard>
  );
}
function GuardedAdminCoupons() {
  return (
    <AdminRouteGuard>
      <AdminCoupons />
    </AdminRouteGuard>
  );
}
function GuardedAdminSettings() {
  return (
    <AdminRouteGuard>
      <AdminSettings />
    </AdminRouteGuard>
  );
}
function GuardedAdminPaymentSettings() {
  return (
    <AdminRouteGuard>
      <AdminPaymentSettings />
    </AdminRouteGuard>
  );
}
function GuardedAdminInvoices() {
  return (
    <AdminRouteGuard>
      <AdminInvoices />
    </AdminRouteGuard>
  );
}
function GuardedAdminCategories() {
  return (
    <AdminRouteGuard>
      <AdminCategories />
    </AdminRouteGuard>
  );
}

const adminRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin",
  component: GuardedAdminDashboard,
});

const adminProductsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin/products",
  component: GuardedAdminProducts,
});

const adminProductNewRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin/products/new",
  component: GuardedAdminProductNew,
});

const adminProductEditRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin/products/$id/edit",
  component: GuardedAdminProductEdit,
});

const adminOrdersRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin/orders",
  component: GuardedAdminOrders,
});

const adminCouponsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin/coupons",
  component: GuardedAdminCoupons,
});

const adminSettingsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin/settings",
  component: GuardedAdminSettings,
});

const adminPaymentSettingsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin/payment-settings",
  component: GuardedAdminPaymentSettings,
});

const adminInvoicesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin/invoices",
  component: GuardedAdminInvoices,
});

const adminLoginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/secure-admin-panel-login",
  component: AdminLoginPage,
});

const adminCategoriesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin/categories",
  component: GuardedAdminCategories,
});

const aboutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/about",
  component: StaticPage,
});

const contactRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/contact",
  component: StaticPage,
});

const faqRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/faq",
  component: StaticPage,
});

const privacyRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/privacy",
  component: StaticPage,
});

const notFoundRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "*",
  component: NotFoundPage,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  productsRoute,
  productDetailRoute,
  cartRoute,
  wishlistRoute,
  checkoutRoute,
  checkoutConfirmationRoute,
  ordersRoute,
  orderDetailRoute,
  trackOrderRoute,
  profileRoute,
  adminRoute,
  adminProductsRoute,
  adminProductNewRoute,
  adminProductEditRoute,
  adminOrdersRoute,
  adminCouponsRoute,
  adminSettingsRoute,
  adminPaymentSettingsRoute,
  adminInvoicesRoute,
  adminLoginRoute,
  adminCategoriesRoute,
  aboutRoute,
  contactRoute,
  faqRoute,
  privacyRoute,
  notFoundRoute,
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
      <RouterProvider router={router} />
    </ThemeProvider>
  );
}
