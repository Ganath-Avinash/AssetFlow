import { Link, Outlet, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Users,
  HardDrive,
  Network,
  AppWindow,
  ArrowRightLeft,
  Undo2,
  BarChart3,
  Settings,
  LogOut,
  Info,
  Store,
} from "lucide-react";
import { GlobalSearch } from "@/components/global-search";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth-context";
import { NotificationsDropdown } from "@/components/notifications-dropdown";
import { DEMO } from "@/lib/api";

const navItems = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/users", label: "Users", icon: Users },
  { to: "/assets", label: "Assets", icon: HardDrive },
  { to: "/network", label: "Network", icon: Network },
  { to: "/software", label: "Software", icon: AppWindow },
  { to: "/vendors", label: "Vendors", icon: Store },
  { to: "/assignments", label: "Assignments", icon: ArrowRightLeft },
  { to: "/withdrawals", label: "Withdrawals", icon: Undo2 },
  { to: "/reports", label: "Reports", icon: BarChart3 },
  { to: "/settings", label: "Settings", icon: Settings },
  { to: "/credits", label: "Credits", icon: Info },
];

export function AppLayout() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { role, logout } = useAuth();

  const filteredNavItems = navItems.filter((item) => {
    if (role === "regular" && ["/assignments", "/withdrawals", "/settings"].includes(item.to)) {
      return false;
    }
    return true;
  });

  return (
    <div className="h-screen overflow-hidden flex bg-background">
      {/* Sidebar */}
      <aside className="w-14 lg:w-60 shrink-0 bg-sidebar text-sidebar-foreground flex flex-col border-r border-sidebar-border">
        <div className="h-16 px-2.5 lg:px-5 flex items-center gap-2.5 border-b border-sidebar-border">
          <div className="size-9 rounded-md bg-white flex items-center justify-center p-1 shadow-sm">
            <HardDrive className="size-5 text-primary" aria-hidden />
          </div>
          <div className="hidden lg:block">
            <div className="text-sm font-bold leading-tight text-white">AssetFlow</div>
            <div className="text-[10px] text-sidebar-foreground/70 uppercase tracking-wider">
              Asset Management
            </div>
          </div>
        </div>

        <nav className="flex-1 p-2 lg:p-3 space-y-0.5 overflow-y-auto">
          {filteredNavItems.map((item) => {
            const active =
              pathname === item.to || (item.to !== "/dashboard" && pathname.startsWith(item.to));
            return (
              <Link
                key={item.to}
                to={item.to}
                title={item.label}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                  active
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-sidebar-foreground/80 hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground",
                )}
              >
                <item.icon className="size-4 shrink-0" />
                <span className="sr-only lg:not-sr-only">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-2 lg:p-3 border-t border-sidebar-border space-y-1">
          <Link
            to="/"
            onClick={logout}
            title="Sign out"
            className="flex items-center gap-3 px-3 py-2 rounded-md text-sm text-sidebar-foreground/80 hover:bg-sidebar-accent/50"
          >
            <LogOut className="size-4 shrink-0" />
            <span className="sr-only lg:not-sr-only">Sign out</span>
          </Link>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 shrink-0 border-b bg-card flex items-center gap-4 px-4 lg:px-6">
          <GlobalSearch />
          <NotificationsDropdown />
          <div className="flex items-center gap-3 pl-4 border-l">
            <div className="text-right hidden sm:block">
              <div className="text-sm font-medium leading-tight">
                {role === "admin" ? "Admin User" : "Regular User"}
              </div>
              <div className="text-xs text-muted-foreground">IT Operations</div>
            </div>
            <div className="size-9 rounded-full bg-primary text-primary-foreground grid place-items-center text-sm font-semibold">
              {role === "admin" ? "AU" : "RU"}
            </div>
          </div>
        </header>

        {DEMO && (
          <div className="shrink-0 border-b bg-warning/15 px-6 py-2 text-xs text-foreground">
            <strong>Demo.</strong> Every person and device here is made up. Try anything: changes
            stay in this tab and reset when you reload.
          </div>
        )}
        <main className="flex-1 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
