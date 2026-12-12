import { Link } from "@tanstack/react-router";
import { ArrowLeftRight } from "lucide-react";

import { BrandLogo } from "./brand";

/** Top bar shared by the customer and delivery staff portals. */
export function PortalHeader({ portal, children }: { portal: string; children?: React.ReactNode }) {
  return (
    <header className="sticky top-0 z-20 border-b bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <BrandLogo subtitle={portal} />
        <div className="flex shrink-0 items-center gap-2">
          {children}
          <Link
            to="/"
            className="inline-flex h-9 items-center gap-2 rounded-lg border bg-background px-3 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            <ArrowLeftRight className="size-4" aria-hidden />
            <span className="hidden sm:inline">Switch portal</span>
            <span className="sr-only sm:hidden">Switch portal</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
