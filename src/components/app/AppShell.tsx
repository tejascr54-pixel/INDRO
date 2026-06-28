import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { Home, LineChart, Wallet, Coins, Bell, User } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";

const tabs = [
  { to: "/app", label: "Home", icon: Home, end: true },
  { to: "/app/markets", label: "Markets", icon: LineChart, end: false },
  { to: "/app/wallet", label: "Wallet", icon: Wallet, end: false },
  { to: "/app/rewards", label: "Earn", icon: Coins, end: false },
  { to: "/app/alerts", label: "Alerts", icon: Bell, end: false },
];

export const AppShell = () => {
  const { user, loading } = useAuth();
  const nav = useNavigate();

  useEffect(() => {
    if (!loading && !user) nav("/auth", { replace: true });
  }, [user, loading, nav]);

  if (loading) {
    return (
      <div className="min-h-screen grid place-items-center">
        <div className="h-10 w-10 rounded-full border-2 border-primary/30 border-t-primary animate-spin" />
      </div>
    );
  }
  if (!user) return null;

  return (
    <div className="min-h-screen pb-24 max-w-md mx-auto relative">
      <NavLink to="/app/profile" className="absolute top-4 right-4 z-30 h-10 w-10 rounded-full glass grid place-items-center hover:border-primary/40">
        <User className="h-4 w-4" />
      </NavLink>
      <main className="px-4 pt-4">
        <Outlet />
      </main>

      <nav className="fixed bottom-3 inset-x-0 z-40 px-3">
        <div className="max-w-md mx-auto glass rounded-2xl px-2 py-2 flex items-center justify-between">
          {tabs.map((t) => (
            <NavLink
              key={t.to}
              to={t.to}
              end={t.end}
              className={({ isActive }) =>
                cn(
                  "flex-1 flex flex-col items-center gap-0.5 py-2 rounded-xl text-[10px] uppercase tracking-wider transition-all",
                  isActive ? "text-primary bg-primary/10" : "text-muted-foreground hover:text-foreground",
                )
              }
            >
              <t.icon className="h-5 w-5" />
              {t.label}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
};