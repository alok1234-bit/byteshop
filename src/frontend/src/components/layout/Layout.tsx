import type { ReactNode } from "react";
import { Toaster } from "sonner";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <div
      className="flex flex-col min-h-screen bg-background text-foreground"
      style={{ colorScheme: "dark" }}
    >
      <Header />
      <Sidebar />
      {/* Push content below fixed header (h-16 + optional mobile search ~h-12) */}
      <main className="flex-1 mt-16 flex flex-col" data-ocid="main_content">
        {children}
      </main>
      <Footer />
      <Toaster
        position="bottom-right"
        richColors
        toastOptions={{
          classNames: {
            toast: "font-body",
          },
        }}
      />
    </div>
  );
}
