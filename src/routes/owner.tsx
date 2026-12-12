import { createFileRoute, Outlet } from "@tanstack/react-router";

import { OwnerSidebar } from "@/components/dairy/owner-sidebar";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { formatFullDate } from "@/lib/dairy/dates";
import { useDairy } from "@/lib/dairy/store";

export const Route = createFileRoute("/owner")({
  component: OwnerLayout,
});

function OwnerLayout() {
  const { today } = useDairy();
  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-surface">
        <OwnerSidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b bg-background/90 px-4 backdrop-blur sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <SidebarTrigger aria-label="Toggle menu" />
              <p className="truncate text-sm font-medium text-muted-foreground">{formatFullDate(today)}</p>
            </div>
            <div className="flex shrink-0 items-center gap-3">
              <div className="hidden text-right leading-tight sm:block">
                <p className="text-sm font-semibold text-foreground">Shetty Dairy</p>
                <p className="text-xs text-muted-foreground">Owner</p>
              </div>
              <span className="grid size-9 place-items-center rounded-full bg-primary-soft text-sm font-bold text-primary-strong">
                SD
              </span>
            </div>
          </header>
          <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 p-4 sm:p-6 lg:p-8">
            <Outlet />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
