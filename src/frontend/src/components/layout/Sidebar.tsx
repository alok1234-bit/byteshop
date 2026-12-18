import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useUpdateEmailSubscription } from "@/hooks/useBackend";
import { useStore } from "@/store/useStore";
import { Link } from "@tanstack/react-router";
import { ChevronRight, Send, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const CUSTOMER_SERVICE_LINKS = [
  { label: "My Orders", to: "/orders" },
  { label: "Track Order", to: "/track-order" },
  { label: "Wishlist", to: "/wishlist" },
  { label: "Cart", to: "/cart" },
];

const CATEGORY_LINKS = [
  { label: "Electronics", to: "/products?category=electronics" },
  { label: "Clothing & Fashion", to: "/products?category=clothing" },
  { label: "Home & Garden", to: "/products?category=home-garden" },
  { label: "Sports & Outdoors", to: "/products?category=sports" },
  { label: "Books & Media", to: "/products?category=books" },
];

export function Sidebar() {
  const { sidebarOpen, setSidebarOpen } = useStore();
  const [email, setEmail] = useState("");
  const subscribe = useUpdateEmailSubscription();

  const close = () => setSidebarOpen(false);

  const handleSubscribe = () => {
    if (!email.includes("@")) {
      toast.error("Please enter a valid email address");
      return;
    }
    subscribe.mutate(
      { email, subscribed: true },
      {
        onSuccess: () => {
          toast.success("Subscribed successfully!");
          setEmail("");
        },
        onError: () => toast.error("Something went wrong, please try again."),
      },
    );
  };

  return (
    <>
      {/* Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
          onClick={close}
          onKeyDown={(e) => e.key === "Escape" && close()}
          aria-hidden="true"
          role="presentation"
        />
      )}

      {/* Drawer */}
      <aside
        data-ocid="sidebar"
        className={`fixed top-0 left-0 h-full w-80 max-w-[90vw] z-50 bg-card border-r border-border shadow-2xl transform transition-transform duration-300 ease-in-out flex flex-col ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        aria-label="Navigation sidebar"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <Link to="/" onClick={close} className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center font-display font-bold text-primary-foreground text-sm">
              B
            </div>
            <span className="font-display font-semibold text-foreground text-lg">
              ByteShop
            </span>
          </Link>
          <Button
            variant="ghost"
            size="icon"
            onClick={close}
            aria-label="Close sidebar"
            data-ocid="sidebar.close_button"
            className="hover:bg-muted"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto px-5 py-6 space-y-8">
          {/* Customer Service */}
          <section>
            <h3 className="text-xs font-display font-semibold tracking-widest uppercase text-primary mb-3">
              Customer Service
            </h3>
            <ul className="space-y-1">
              {CUSTOMER_SERVICE_LINKS.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    onClick={close}
                    className="flex items-center justify-between px-3 py-2.5 rounded-lg text-foreground/80 hover:text-foreground hover:bg-muted transition-colors group"
                    data-ocid={`sidebar.${link.label.toLowerCase().replace(/\s+/g, "_")}.link`}
                  >
                    <span className="text-sm font-body">{link.label}</span>
                    <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          {/* Popular Categories */}
          <section>
            <h3 className="text-xs font-display font-semibold tracking-widest uppercase text-primary mb-3">
              Popular Categories
            </h3>
            <ul className="space-y-1">
              {CATEGORY_LINKS.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    onClick={close}
                    className="flex items-center justify-between px-3 py-2.5 rounded-lg text-foreground/80 hover:text-foreground hover:bg-muted transition-colors group"
                    data-ocid={`sidebar.${link.label.toLowerCase().replace(/\s+/g, "_")}.link`}
                  >
                    <span className="text-sm font-body">{link.label}</span>
                    <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          {/* Stay Connected */}
          <section>
            <h3 className="text-xs font-display font-semibold tracking-widest uppercase text-primary mb-3">
              Stay Connected
            </h3>
            <p className="text-xs text-muted-foreground mb-3">
              Subscribe for deals and new arrivals.
            </p>
            <div className="flex gap-2">
              <Input
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSubscribe()}
                className="flex-1 h-10 text-sm bg-background border-input"
                data-ocid="sidebar.email_input"
              />
              <Button
                size="icon"
                onClick={handleSubscribe}
                disabled={subscribe.isPending}
                aria-label="Subscribe"
                data-ocid="sidebar.subscribe_button"
                className="h-10 w-10 shrink-0"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </section>
        </div>
      </aside>
    </>
  );
}
