import { Link, useRouterState } from "@tanstack/react-router";
import {
  ArrowLeftRight,
  BarChart3,
  CalendarOff,
  LayoutDashboard,
  ReceiptText,
  Truck,
  Users,
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";

import { BrandLogo, BrandMark } from "./brand";

const ITEMS = [
  { title: "Overview", to: "/owner", icon: LayoutDashboard },
  { title: "Households", to: "/owner/households", icon: Users },
  { title: "Deliveries", to: "/owner/deliveries", icon: Truck },
  { title: "Billing", to: "/owner/billing", icon: ReceiptText },
  { title: "Pauses", to: "/owner/pauses", icon: CalendarOff },
  { title: "Analytics", to: "/owner/analytics", icon: BarChart3 },
] as const;

export function OwnerSidebar() {
  const { state, isMobile, setOpenMobile } = useSidebar();
  const collapsed = state === "collapsed" && !isMobile;
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const current = pathname.replace(/\/$/, "") || "/";

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="h-16 justify-center border-b px-3">
        {collapsed ? <BrandMark className="size-8" /> : <BrandLogo subtitle="Owner portal" />}
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Manage</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {ITEMS.map((item) => (
                <SidebarMenuItem key={item.to}>
                  <SidebarMenuButton asChild isActive={current === item.to} tooltip={item.title}>
                    <Link to={item.to} onClick={() => setOpenMobile(false)}>
                      <item.icon aria-hidden />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild tooltip="Switch portal">
              <Link to="/">
                <ArrowLeftRight aria-hidden />
                <span>Switch portal</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
