import { Separator } from "@/components/ui/separator";
import { Link } from "@tanstack/react-router";
import { Github, Instagram, Twitter } from "lucide-react";

const FOOTER_LINKS = [
  { label: "About ByteShop", to: "/about" },
  { label: "Contact Us", to: "/contact" },
  { label: "FAQ", to: "/faq" },
  { label: "Privacy Policy", to: "/privacy" },
];

const SOCIAL_LINKS = [
  { icon: Twitter, label: "Twitter", href: "#" },
  { icon: Instagram, label: "Instagram", href: "#" },
  { icon: Github, label: "GitHub", href: "#" },
];

export function Footer() {
  const year = new Date().getFullYear();
  const utm = `utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "byteshop")}`;

  return (
    <footer
      className="bg-card border-t border-border mt-auto"
      data-ocid="footer"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row items-start justify-between gap-6 mb-6">
          {/* Brand */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center font-display font-bold text-primary-foreground text-xs select-none">
                B
              </div>
              <span className="font-display font-bold text-foreground text-base tracking-tight">
                ByteShop
              </span>
            </div>
            <p className="text-xs text-muted-foreground max-w-xs leading-relaxed">
              Premium products, unbeatable prices. Shop the future of retail.
            </p>
            <div className="flex items-center gap-2 mt-1">
              {SOCIAL_LINKS.map(({ icon: Icon, label, href }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-full border border-border flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary/40 transition-smooth"
                  data-ocid={`footer.${label.toLowerCase()}_link`}
                >
                  <Icon className="w-3.5 h-3.5" strokeWidth={1.5} />
                </a>
              ))}
            </div>
          </div>

          {/* Links */}
          <nav
            className="flex flex-wrap gap-x-8 gap-y-2"
            aria-label="Footer navigation"
          >
            {FOOTER_LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="text-sm text-muted-foreground hover:text-primary transition-colors"
                data-ocid={`footer.${link.label.toLowerCase().replace(/\s+/g, "_")}.link`}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <Separator className="mb-4" />

        <p className="text-xs text-muted-foreground text-center sm:text-left">
          © {year}{" "}
          <a
            href={`https://caffeine.ai?${utm}`}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-primary transition-colors"
          >
            ByteShop. Built with love using caffeine.ai
          </a>
        </p>
      </div>
    </footer>
  );
}
