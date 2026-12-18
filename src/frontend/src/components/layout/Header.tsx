import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { useStore } from "@/store/useStore";
import { formatPrincipal, useAuth } from "@/utils/auth";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  Heart,
  LogOut,
  Menu,
  Moon,
  Package,
  Search,
  ShoppingCart,
  Sun,
  User,
} from "lucide-react";
import { useTheme } from "next-themes";
import { useCallback, useRef, useState } from "react";

export function Header() {
  const { theme, setTheme } = useTheme();
  const {
    cartCount,
    wishlistCount,
    toggleSidebar,
    searchQuery,
    setSearchQuery,
    isAdminAuthenticated,
  } = useStore();
  const { isLoggedIn, principalText, logout } = useAuth();
  const navigate = useNavigate();
  const [localSearch, setLocalSearch] = useState(searchQuery);

  const isDark = theme === "dark";

  // --- Hidden 5-click admin trigger ---
  const clickCountRef = useRef(0);
  const clickTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleLogoClick = useCallback(
    (e: React.MouseEvent) => {
      // Don't block navigation on first click — only intercept after 5 clicks
      clickCountRef.current += 1;

      // Reset the debounce timer every click
      if (clickTimerRef.current) clearTimeout(clickTimerRef.current);
      clickTimerRef.current = setTimeout(() => {
        clickCountRef.current = 0;
      }, 3000);

      if (clickCountRef.current >= 5) {
        e.preventDefault();
        clickCountRef.current = 0;
        if (clickTimerRef.current) clearTimeout(clickTimerRef.current);
        navigate({ to: "/secure-admin-panel-login" });
      }
    },
    [navigate],
  );
  // ------------------------------------

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchQuery(localSearch);
    navigate({
      to: "/products",
      search: { search: localSearch, category: undefined },
    });
  };

  return (
    <header
      className="fixed top-0 left-0 right-0 z-30 bg-[#0a0a0a] border-b border-border"
      data-ocid="header"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3 h-16">
          {/* Hamburger (mobile) */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden shrink-0 hover:bg-muted"
            onClick={toggleSidebar}
            aria-label="Open menu"
            data-ocid="header.hamburger_button"
          >
            <Menu className="w-5 h-5" />
          </Button>

          {/* Logo — hidden 5-click admin trigger */}
          <Link
            to="/"
            className="flex items-center gap-2 shrink-0"
            data-ocid="header.logo_link"
            onClick={handleLogoClick}
          >
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center font-display font-bold text-primary-foreground text-sm select-none shadow-[0_0_12px_0_oklch(0.58_0_0_/_0.5)]">
              B
            </div>
            <span className="hidden sm:block font-display font-bold text-foreground text-lg leading-none tracking-tight">
              ByteShop
            </span>
          </Link>

          {/* Search (desktop) */}
          <form
            onSubmit={handleSearch}
            className="hidden md:flex flex-1 max-w-xl mx-auto"
          >
            <div className="relative w-full">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground"
                strokeWidth={1.5}
              />
              <Input
                type="search"
                placeholder="Search products..."
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                className="pl-9 h-10 bg-muted/40 border-border/60 rounded-full w-full placeholder:text-muted-foreground/60 focus-visible:ring-primary/50"
                data-ocid="header.search_input"
              />
            </div>
          </form>

          {/* Right actions */}
          <div className="flex items-center gap-1 ml-auto">
            {/* Theme toggle */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(isDark ? "light" : "dark")}
              aria-label="Toggle theme"
              data-ocid="header.theme_toggle"
              className="hover:bg-muted rounded-full"
            >
              {isDark ? (
                <Sun className="w-5 h-5" strokeWidth={1.5} />
              ) : (
                <Moon className="w-5 h-5" strokeWidth={1.5} />
              )}
            </Button>

            {/* Wishlist */}
            <Button
              variant="ghost"
              size="icon"
              asChild
              className="relative hover:bg-muted rounded-full"
            >
              <Link
                to="/wishlist"
                aria-label="Wishlist"
                data-ocid="header.wishlist_button"
              >
                <Heart className="w-5 h-5" strokeWidth={1.5} />
                {wishlistCount > 0 && (
                  <Badge
                    variant="default"
                    className="absolute -top-1 -right-1 h-4 min-w-4 p-0 flex items-center justify-center text-[10px] rounded-full bg-primary text-primary-foreground font-bold"
                  >
                    {wishlistCount > 99 ? "99+" : wishlistCount}
                  </Badge>
                )}
              </Link>
            </Button>

            {/* Cart */}
            <Button
              variant="ghost"
              size="icon"
              asChild
              className="relative hover:bg-muted rounded-full"
            >
              <Link to="/cart" aria-label="Cart" data-ocid="header.cart_button">
                <ShoppingCart className="w-5 h-5" strokeWidth={1.5} />
                {cartCount > 0 && (
                  <Badge
                    variant="default"
                    className="absolute -top-1 -right-1 h-4 min-w-4 p-0 flex items-center justify-center text-[10px] rounded-full bg-primary text-primary-foreground font-bold"
                  >
                    {cartCount > 99 ? "99+" : cartCount}
                  </Badge>
                )}
              </Link>
            </Button>

            {/* User */}
            {isLoggedIn ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="User menu"
                    data-ocid="header.user_menu_button"
                    className="hover:bg-muted rounded-full"
                  >
                    <User className="w-5 h-5" strokeWidth={1.5} />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <div className="px-2 py-1.5">
                    <p className="text-xs text-muted-foreground">
                      Signed in as
                    </p>
                    <p className="text-sm font-medium truncate">
                      {formatPrincipal(principalText)}
                    </p>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link to="/profile" data-ocid="header.profile_link">
                      <User className="w-4 h-4 mr-2" />
                      Profile
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/orders" data-ocid="header.orders_link">
                      <Package className="w-4 h-4 mr-2" />
                      My Orders
                    </Link>
                  </DropdownMenuItem>
                  {isAdminAuthenticated && (
                    <DropdownMenuItem asChild>
                      <Link to="/admin" data-ocid="header.admin_link">
                        Admin Dashboard
                      </Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={logout}
                    className="text-destructive focus:text-destructive"
                    data-ocid="header.logout_button"
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    Sign Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button
                variant="default"
                size="sm"
                onClick={() => navigate({ to: "/profile" })}
                className="ml-1 font-display font-semibold text-xs rounded-full px-4 bg-primary text-primary-foreground hover:opacity-90"
                data-ocid="header.login_button"
              >
                Sign In
              </Button>
            )}
          </div>
        </div>

        {/* Mobile search */}
        <form onSubmit={handleSearch} className="md:hidden pb-3">
          <div className="relative">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground"
              strokeWidth={1.5}
            />
            <Input
              type="search"
              placeholder="Search products..."
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              className="pl-9 h-9 bg-muted/40 border-border/60 rounded-full w-full text-sm placeholder:text-muted-foreground/60"
              data-ocid="header.search_input_mobile"
            />
          </div>
        </form>
      </div>
    </header>
  );
}
