import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import { Home } from "lucide-react";

export default function NotFoundPage() {
  return (
    <div
      className="flex-1 flex items-center justify-center px-4 py-24 text-center"
      data-ocid="not_found_page"
    >
      <div>
        <p className="font-display font-bold text-8xl text-primary mb-4">404</p>
        <h1 className="font-display font-bold text-2xl text-foreground mb-3">
          Page not found
        </h1>
        <p className="text-muted-foreground mb-8">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Button asChild data-ocid="not_found.home_button">
          <Link to="/">
            <Home className="w-4 h-4 mr-2" /> Back to Home
          </Link>
        </Button>
      </div>
    </div>
  );
}
