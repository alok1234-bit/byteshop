import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useStore } from "@/store/useStore";
import {
  clearAdminSession,
  getAdminSession,
  isAdminSessionValid,
  saveAdminSession,
} from "@/utils/auth";
import { useAuth } from "@/utils/auth";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  AlertTriangle,
  CreditCard,
  FolderOpen,
  LayoutDashboard,
  LogIn,
  Menu,
  Package,
  Receipt,
  RefreshCw,
  Settings,
  ShoppingBag,
  Tag,
  X,
} from "lucide-react";
import { type ReactNode, useEffect, useState } from "react";

const NAV_ITEMS = [
  { icon: LayoutDashboard, label: "Dashboard", to: "/admin" },
  { icon: Package, label: "Products", to: "/admin/products" },
  { icon: FolderOpen, label: "Categories", to: "/admin/categories" },
  { icon: ShoppingBag, label: "Orders", to: "/admin/orders" },
  { icon: Tag, label: "Coupons", to: "/admin/coupons" },
  { icon: Receipt, label: "Invoices", to: "/admin/invoices" },
  { icon: Settings, label: "Settings", to: "/admin/settings" },
  { icon: CreditCard, label: "Payments", to: "/admin/payment-settings" },
] as const;

interface AdminLayoutProps {
  children: ReactNode;
  title?: string;
}

export function AdminLayout({ children, title }: AdminLayoutProps) {
  const { isLoggedIn, isAdmin } = useAuth();
  const { isAdminAuthenticated, setAdminAuthenticated } = useStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [timeLeft, setTimeLeft] = useState<number | null>(null); // ms
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();

  // Sync localStorage session into zustand on mount
  useEffect(() => {
    if (isAdminSessionValid()) {
      setAdminAuthenticated(true);
    } else {
      setAdminAuthenticated(false);
    }
  }, [setAdminAuthenticated]);

  // Session countdown ticker
  useEffect(() => {
    const tick = () => {
      const session = getAdminSession();
      if (!session) {
        setTimeLeft(null);
        return;
      }
      const left = session.expiresAt - Date.now();
      if (left <= 0) {
        clearAdminSession();
        setAdminAuthenticated(false);
        navigate({ to: "/" });
        return;
      }
      setTimeLeft(left);
    };
    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, [setAdminAuthenticated, navigate]);

  function handleExtendSession() {
    const session = getAdminSession();
    if (!session) return;
    saveAdminSession(session.token, session.principal);
    const newSession = getAdminSession();
    if (newSession) setTimeLeft(newSession.expiresAt - Date.now());
  }

  const sessionActive = isAdminAuthenticated || isAdminSessionValid();
  const showWarning = timeLeft !== null && timeLeft < 5 * 60 * 1000;
  const minsLeft = timeLeft !== null ? Math.ceil(timeLeft / 60_000) : 0;

  if (!isLoggedIn) {
    return (
      <div
        className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4"
        data-ocid="admin_auth_gate"
      >
        <div className="text-center max-w-sm">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto mb-5">
            <LayoutDashboard className="w-7 h-7 text-primary" />
          </div>
          <h1 className="font-display font-bold text-2xl text-foreground mb-2">
            Admin Access Required
          </h1>
          <p className="text-muted-foreground text-sm mb-6">
            Sign in with an admin Internet Identity to access the dashboard.
          </p>
          <Button
            onClick={() => navigate({ to: "/secure-admin-panel-login" })}
            className="w-full gap-2"
            data-ocid="admin.login_button"
          >
            <LogIn className="w-4 h-4" /> Admin Sign In
          </Button>
        </div>
      </div>
    );
  }

  if (!isAdmin && !sessionActive) {
    return (
      <div
        className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4"
        data-ocid="admin_access_denied"
      >
        <div className="text-center max-w-sm">
          <div className="w-16 h-16 rounded-2xl bg-destructive/10 border border-destructive/20 flex items-center justify-center mx-auto mb-5">
            <LayoutDashboard className="w-7 h-7 text-destructive" />
          </div>
          <h1 className="font-display font-bold text-2xl text-foreground mb-2">
            Access Denied
          </h1>
          <p className="text-muted-foreground text-sm mb-6">
            You need admin access. Please{" "}
            <Link
              to="/secure-admin-panel-login"
              className="text-primary hover:underline"
            >
              login as admin
            </Link>
            .
          </p>
          <Button variant="outline" asChild>
            <Link to="/">Go to Store</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col">
      {/* Session warning banner */}
      {showWarning && (
        <div
          className="flex items-center justify-between gap-3 px-4 py-2.5 bg-primary/10 border-b border-primary/30 text-sm text-primary"
          data-ocid="admin.session_warning_banner"
        >
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" strokeWidth={1.5} />
            <span>
              Your admin session expires in{" "}
              <strong>
                {minsLeft} minute{minsLeft !== 1 ? "s" : ""}
              </strong>
              .
            </span>
          </div>
          <Button
            size="sm"
            variant="outline"
            className="h-7 text-xs border-primary/40 text-primary hover:bg-primary/10 gap-1"
            onClick={handleExtendSession}
            data-ocid="admin.session_extend_button"
          >
            <RefreshCw className="w-3 h-3" /> Extend
          </Button>
        </div>
      )}

      <div className="flex flex-1 min-h-0">
        {/* Mobile overlay */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/80 lg:hidden"
            onClick={() => setSidebarOpen(false)}
            onKeyDown={(e) => e.key === "Escape" && setSidebarOpen(false)}
            role="presentation"
          />
        )}

        {/* Sidebar */}
        <aside
          className={`fixed top-16 left-0 z-50 h-[calc(100vh-4rem)] w-60 bg-card border-r border-border flex flex-col transition-transform duration-300 lg:static lg:translate-x-0 lg:z-auto ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
          data-ocid="admin_sidebar"
        >
          {/* Sidebar header */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-border">
            <div className="flex items-center gap-2">
              <span className="font-display font-bold text-base text-foreground">
                Admin Panel
              </span>
              <Badge className="bg-primary/15 text-primary border-primary/20 text-[10px] py-0 px-1.5">
                ADMIN
              </Badge>
            </div>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-muted-foreground hover:text-foreground"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Nav links */}
          <nav className="flex-1 px-3 py-4 space-y-0.5" data-ocid="admin_nav">
            {NAV_ITEMS.map((item) => {
              const isActive = pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setSidebarOpen(false)}
                  data-ocid={`admin_nav.${item.label.toLowerCase()}_link`}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-smooth ${
                    isActive
                      ? "bg-primary/15 text-primary border border-primary/20"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  <item.icon className="w-4 h-4 flex-shrink-0" />
                  {item.label}
                  {isActive && (
                    <span className="ml-auto w-1.5 h-1.5 rounded-full bg-primary" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Footer */}
          <div className="px-5 py-4 border-t border-border">
            <Button
              variant="outline"
              size="sm"
              className="w-full text-xs"
              asChild
            >
              <Link to="/">← Back to Store</Link>
            </Button>
          </div>
        </aside>

        {/* Main content */}
        <div className="flex-1 min-w-0 flex flex-col">
          {/* Top bar */}
          <div className="sticky top-16 z-30 bg-card border-b border-border px-4 sm:px-6 py-3 flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden text-muted-foreground hover:text-foreground p-1.5 rounded-md hover:bg-muted"
              aria-label="Open sidebar"
              data-ocid="admin_sidebar.open_modal_button"
            >
              <Menu className="w-5 h-5" />
            </button>
            {title && (
              <h1 className="font-display font-bold text-lg text-foreground truncate">
                {title}
              </h1>
            )}
          </div>

          <div className="flex-1 overflow-auto">{children}</div>
        </div>
      </div>
    </div>
  );
}
