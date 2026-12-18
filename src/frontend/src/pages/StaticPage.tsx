import { useRouterState } from "@tanstack/react-router";

const PAGE_META: Record<string, { title: string; description: string }> = {
  "/about": {
    title: "About ByteShop",
    description:
      "ByteShop is a modern e-commerce platform built for people who demand quality products and a seamless shopping experience. We curate the best in electronics, fashion, home goods, sports equipment, and more — all in one place.",
  },
  "/contact": {
    title: "Contact Us",
    description:
      "Have a question, concern, or feedback? We'd love to hear from you. Our support team is available Monday through Friday, 9 AM – 6 PM EST. You can reach us at support@byteshop.com or use the contact form linked in your order confirmation emails.",
  },
  "/faq": {
    title: "Frequently Asked Questions",
    description:
      "Find answers to common questions about orders, shipping, returns, payments, and your ByteShop account. If you can't find what you're looking for, don't hesitate to reach out to our support team.",
  },
  "/privacy": {
    title: "Privacy Policy",
    description:
      "Your privacy matters to us. ByteShop collects only the information necessary to process your orders and improve your experience. We never sell your personal data to third parties. All data is encrypted in transit and at rest on the Internet Computer infrastructure.",
  },
};

export default function StaticPage() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const meta = PAGE_META[pathname] ?? {
    title: "ByteShop",
    description: "Coming soon.",
  };

  return (
    <div
      className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-16"
      data-ocid="static_page"
    >
      <h1 className="font-display font-bold text-3xl text-foreground mb-6">
        {meta.title}
      </h1>
      <div className="h-px w-16 bg-primary mb-8" />
      <p className="text-muted-foreground leading-relaxed text-base">
        {meta.description}
      </p>
      <p className="mt-8 text-sm text-muted-foreground/60">
        More details coming soon. Check back later for updates.
      </p>
    </div>
  );
}
