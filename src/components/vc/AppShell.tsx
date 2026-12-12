import { Link, useNavigate } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { CalendarDays, ClipboardList, Compass, HeartHandshake, LayoutDashboard, LogOut, Menu, Settings2, TrendingUp, User } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useStore } from "@/lib/store";

const nav = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/explore", label: "Explore", icon: Compass },
  { to: "/applications", label: "My Applications", icon: ClipboardList },
  { to: "/events", label: "Events", icon: CalendarDays },
  { to: "/impact", label: "Impact & Hours", icon: TrendingUp },
  { to: "/profile", label: "Profile", icon: User },
  { to: "/admin", label: "Organizer", icon: Settings2 },
] as const;
const mobileNav = [nav[0], nav[1], nav[2], nav[3], nav[5]];

function Brand({ light }: { light?: boolean }) {
  return (
    <Link to="/" className="flex items-center gap-2.5">
      <span className="grid size-9 place-items-center rounded-xl bg-coral text-coral-foreground"><HeartHandshake className="size-5" /></span>
      <span className="leading-tight">
        <span className={`block font-display text-base font-bold tracking-wide ${light ? "text-sidebar-accent-foreground" : "text-primary"}`}>VOLUNTEER CONNECT</span>
        <span className={`block text-[11px] ${light ? "text-sidebar-foreground/70" : "text-muted-foreground"}`}>Small Actions. Big Change.</span>
      </span>
    </Link>
  );
}

function NavLinks({ onNav }: { onNav?: () => void }) {
  return (
    <nav aria-label="Main" className="flex flex-col gap-1">
      {nav.map((n) => (
        <Link key={n.to} to={n.to} onClick={onNav} activeOptions={{ exact: n.to === "/" }}
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-sidebar-foreground transition-colors hover:bg-sidebar-accent data-[status=active]:bg-sidebar-accent data-[status=active]:text-sidebar-accent-foreground">
          <n.icon className="size-4.5" />{n.label}
        </Link>
      ))}
    </nav>
  );
}

function UserBox() {
  const { state, actions } = useStore();
  const navigate = useNavigate();
  const u = state.user;
  return (
    <div className="rounded-xl bg-sidebar-accent p-3">
      <p className="truncate text-sm font-semibold text-sidebar-accent-foreground">{u?.name ?? "Not signed in"}</p>
      <p className="truncate text-xs text-sidebar-foreground/70">{u?.mode === "guest" ? "Guest demo mode" : u?.email}</p>
      <button className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-sidebar-primary hover:underline"
        onClick={() => { actions.signOut(); toast("Signed out"); navigate({ to: "/auth" }); }}>
        <LogOut className="size-3.5" />{u?.mode === "guest" ? "Sign in / Sign up" : "Sign out"}
      </button>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-card focus:p-2">Skip to content</a>
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col gap-6 bg-sidebar p-5 lg:flex">
        <Brand light />
        <NavLinks />
        <div className="mt-auto"><UserBox /></div>
      </aside>
      <header className="sticky top-0 z-30 flex items-center justify-between border-b bg-background/90 px-4 py-3 backdrop-blur lg:hidden">
        <Brand />
        <Sheet>
          <SheetTrigger asChild><Button size="icon" variant="ghost" aria-label="Open menu"><Menu className="size-5" /></Button></SheetTrigger>
          <SheetContent side="left" className="flex w-72 flex-col gap-6 border-0 bg-sidebar p-5">
            <SheetTitle className="sr-only">Menu</SheetTitle>
            <Brand light />
            <SheetCloseNav />
            <div className="mt-auto"><UserBox /></div>
          </SheetContent>
        </Sheet>
      </header>
      <main id="main" className="px-4 pb-28 pt-6 sm:px-6 lg:ml-64 lg:px-10 lg:pb-12 lg:pt-10">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
      <nav aria-label="Mobile" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
        {mobileNav.map((n) => (
          <Link key={n.to} to={n.to} activeOptions={{ exact: n.to === "/" }}
            className="flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium text-muted-foreground data-[status=active]:text-primary">
            <n.icon className="size-5" />{n.label.replace("My ", "")}
          </Link>
        ))}
      </nav>
    </div>
  );
}

import { SheetClose } from "@/components/ui/sheet";
function SheetCloseNav() {
  return (
    <nav aria-label="Main" className="flex flex-col gap-1">
      {nav.map((n) => (
        <SheetClose asChild key={n.to}>
          <Link to={n.to} activeOptions={{ exact: n.to === "/" }}
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-sidebar-foreground hover:bg-sidebar-accent data-[status=active]:bg-sidebar-accent data-[status=active]:text-sidebar-accent-foreground">
            <n.icon className="size-4.5" />{n.label}
          </Link>
        </SheetClose>
      ))}
    </nav>
  );
}
