import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { Calculator, Home, Plus, Trophy, User, Utensils } from "lucide-react";
import { useEffect, type ReactNode } from "react";

import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

import { DishDetail } from "./DishDetail";
import { LogSheet } from "./LogSheet";

const TABS = [
  { to: "/home", label: "Home", icon: Home },
  { to: "/dining", label: "Dining", icon: Utensils },
  { to: "/social", label: "Social", icon: Trophy },
  { to: "/profile", label: "Profile", icon: User },
] as const;

/** Signed-in screen: scrolling content, bottom navigation and the two global sheets. */
export function AppShell({ children }: { children: ReactNode }) {
  const { hydrated, state, logOpen, setLogOpen, dishId } = useStore();
  const navigate = useNavigate();
  const path = useLocation({ select: (l) => l.pathname });

  useEffect(() => {
    if (hydrated && !state.user) void navigate({ to: "/" });
  }, [hydrated, state.user, navigate]);

  if (!hydrated || !state.user) {
    return (
      <div className="grid flex-1 place-items-center bg-primary">
        <p className="micro">Loading NutriPro Track</p>
      </div>
    );
  }

  const tab = (t: (typeof TABS)[number]) => {
    const active = path === t.to;
    return (
      <Link
        key={t.to}
        to={t.to}
        aria-current={active ? "page" : undefined}
        className={cn(
          "flex flex-1 flex-col items-center justify-center gap-1 py-2 focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset",
          active ? "bg-alert text-alert-foreground" : "text-background",
        )}
      >
        <t.icon className="size-5" aria-hidden />
        <span className="micro">{t.label}</span>
      </Link>
    );
  };

  return (
    <>
      <main className="no-scrollbar min-h-0 flex-1 overflow-y-auto">{children}</main>
      <nav aria-label="Main" className="flex h-16 shrink-0 items-stretch border-t-2 border-foreground bg-foreground">
        {TABS.slice(0, 2).map(tab)}
        <div className="flex flex-1 items-center justify-center">
          <button
            type="button"
            onClick={() => setLogOpen(true)}
            aria-label="Log a meal"
            className="grid size-12 place-items-center border-2 border-background bg-primary text-primary-foreground focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring"
          >
            <Plus className="size-7" strokeWidth={3} aria-hidden />
          </button>
        </div>
        {TABS.slice(2).map(tab)}
      </nav>
      <Link
        to="/calculate"
        aria-current={path === "/calculate" ? "page" : undefined}
        title="Calculate cost per gram of protein"
        className={cn(
          "absolute bottom-20 right-3 z-30 flex items-center gap-2 whitespace-nowrap border-2 border-foreground px-3 py-2 block-shadow focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring",
          path === "/calculate" ? "bg-alert text-alert-foreground" : "bg-primary text-primary-foreground",
        )}
      >
        <Calculator className="size-5" aria-hidden />
        <span className="micro">Calculate</span>
      </Link>
      {dishId ? <DishDetail /> : null}
      {logOpen ? <LogSheet /> : null}
    </>
  );
}
