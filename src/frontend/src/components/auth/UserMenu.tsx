import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useStore } from "@/store/useStore";
import { clearEmailAuthToken, formatPrincipal, useAuth } from "@/utils/auth";
import { Link, useNavigate } from "@tanstack/react-router";
import { Heart, LogOut, Package, User } from "lucide-react";

export function UserMenu() {
  const navigate = useNavigate();
  const { isLoggedIn, principalText, logout } = useAuth();
  const { isEmailAuthenticated, setEmailAuthenticated } = useStore((s) => ({
    isEmailAuthenticated: s.isEmailAuthenticated,
    setEmailAuthenticated: s.setEmailAuthenticated,
  }));

  const handleEmailLogout = () => {
    clearEmailAuthToken();
    localStorage.removeItem("emailAuthEmail");
    localStorage.removeItem("emailAuthName");
    setEmailAuthenticated(false);
  };

  if (!isLoggedIn && !isEmailAuthenticated) {
    return (
      <Button
        variant="default"
        size="sm"
        onClick={() => navigate({ to: "/profile" })}
        className="font-display font-medium text-xs"
        data-ocid="user_menu.login_button"
      >
        Sign In
      </Button>
    );
  }

  if (isEmailAuthenticated && !isLoggedIn) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            aria-label="User menu"
            data-ocid="user_menu.trigger_button"
            className="hover:bg-muted"
          >
            <div className="w-7 h-7 rounded-full bg-[#0A0F2A] border border-[#1A237E]/60 flex items-center justify-center">
              <User className="w-3.5 h-3.5 text-[#818CF8]" />
            </div>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          className="w-52"
          data-ocid="user_menu.dropdown"
        >
          <DropdownMenuLabel className="font-normal pb-1">
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">
              Signed in as
            </p>
            <p className="text-sm font-medium text-foreground truncate">
              {localStorage.getItem("emailAuthName") ??
                localStorage.getItem("emailAuthEmail") ??
                "Email User"}
            </p>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link to="/profile" data-ocid="user_menu.profile_link">
              <User className="w-4 h-4 mr-2 text-muted-foreground" />
              Profile
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link to="/orders" data-ocid="user_menu.orders_link">
              <Package className="w-4 h-4 mr-2 text-muted-foreground" />
              My Orders
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link to="/wishlist" data-ocid="user_menu.wishlist_link">
              <Heart className="w-4 h-4 mr-2 text-muted-foreground" />
              Wishlist
            </Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={handleEmailLogout}
            className="text-destructive focus:text-destructive focus:bg-destructive/10 cursor-pointer"
            data-ocid="user_menu.logout_button"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label="User menu"
          data-ocid="user_menu.trigger_button"
          className="hover:bg-muted"
        >
          <div className="w-7 h-7 rounded-full bg-primary/15 border border-primary/30 flex items-center justify-center">
            <User className="w-3.5 h-3.5 text-primary" />
          </div>
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        className="w-52"
        data-ocid="user_menu.dropdown"
      >
        <DropdownMenuLabel className="font-normal pb-1">
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">
            Signed in as
          </p>
          <p className="text-sm font-mono font-medium text-foreground truncate">
            {formatPrincipal(principalText, 18)}
          </p>
        </DropdownMenuLabel>

        <DropdownMenuSeparator />

        <DropdownMenuItem asChild>
          <Link to="/profile" data-ocid="user_menu.profile_link">
            <User className="w-4 h-4 mr-2 text-muted-foreground" />
            Profile
          </Link>
        </DropdownMenuItem>

        <DropdownMenuItem asChild>
          <Link to="/orders" data-ocid="user_menu.orders_link">
            <Package className="w-4 h-4 mr-2 text-muted-foreground" />
            My Orders
          </Link>
        </DropdownMenuItem>

        <DropdownMenuItem asChild>
          <Link to="/wishlist" data-ocid="user_menu.wishlist_link">
            <Heart className="w-4 h-4 mr-2 text-muted-foreground" />
            Wishlist
          </Link>
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          onClick={logout}
          className="text-destructive focus:text-destructive focus:bg-destructive/10 cursor-pointer"
          data-ocid="user_menu.logout_button"
        >
          <LogOut className="w-4 h-4 mr-2" />
          Sign Out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
