import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowDownLeft, ArrowUpRight, Eye, EyeOff, TrendingDown, TrendingUp } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { usePrices } from "@/hooks/usePrices";
import { supabase } from "@/integrations/supabase/client";
import { fmtINR, fmtNum, fmtPct, fmtUSD, USD_TO_INR } from "@/lib/format";
import { Sparkline } from "@/components/app/Sparkline";
import { Button } from "@/components/ui/button";

interface Wallet { inr_balance: number; usd_balance: number }
interface Holding { coin_id: string; symbol: string; amount: number; avg_buy_price: number }

const Dashboard = () => {
  const { user } = useAuth();
  const { prices } = usePrices();
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [holdings, setHoldings] = useState<Holding[]>([]);
  const [hide, setHide] = useState(false);
  const [name, setName] = useState("");

  useEffect(() => {
    if (!user) return;
    supabase.from("wallets").select("inr_balance,usd_balance").eq("user_id", user.id).single().then(({ data }) => data && setWallet(data as any));
    supabase.from("holdings").select("coin_id,symbol,amount,avg_buy_price").eq("user_id", user.id).then(({ data }) => setHoldings((data as any) || []));
    supabase.from("profiles").select("full_name").eq("id", user.id).single().then(({ data }) => data?.full_name && setName((data as any).full_name.split(" ")[0]));
  }, [user]);

  const priceMap = new Map(prices.map((p) => [p.id, p]));
  const cryptoUsd = holdings.reduce((s, h) => s + Number(h.amount) * (priceMap.get(h.coin_id)?.current_price || 0), 0);
  const fiatUsd = (wallet?.usd_balance ?? 0) + (wallet?.inr_balance ?? 0) / USD_TO_INR;
  const totalUsd = cryptoUsd + fiatUsd;
  const totalInr = totalUsd * USD_TO_INR;

  const gainers = [...prices].sort((a, b) => b.price_change_percentage_24h - a.price_change_percentage_24h).slice(0, 4);
  const losers = [...prices].sort((a, b) => a.price_change_percentage_24h - b.price_change_percentage_24h).slice(0, 4);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs text-muted-foreground uppercase tracking-widest">Welcome back</p>
        <h1 className="text-2xl font-bold">{name || "Trader"} 👋</h1>
      </div>

      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-3xl p-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/15 via-transparent to-secondary/15" />
        <div className="relative">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs text-muted-foreground uppercase tracking-widest">Total Portfolio</span>
            <button onClick={() => setHide(!hide)} className="text-muted-foreground">
              {hide ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          <div className="text-3xl md:text-4xl font-black text-gradient">
            {hide ? "••••••" : fmtINR(totalInr, 0)}
          </div>
          <div className="text-sm text-muted-foreground mt-1">
            {hide ? "≈ ••••••" : `≈ ${fmtUSD(totalUsd)}`}
          </div>

          <div className="grid grid-cols-3 gap-3 mt-5 text-center">
            <div className="rounded-xl bg-background/40 py-2">
              <div className="text-[10px] text-muted-foreground uppercase">INR</div>
              <div className="font-semibold text-sm">{hide ? "•••" : fmtINR(wallet?.inr_balance ?? 0, 0)}</div>
            </div>
            <div className="rounded-xl bg-background/40 py-2">
              <div className="text-[10px] text-muted-foreground uppercase">USD</div>
              <div className="font-semibold text-sm">{hide ? "•••" : fmtUSD(wallet?.usd_balance ?? 0)}</div>
            </div>
            <div className="rounded-xl bg-background/40 py-2">
              <div className="text-[10px] text-muted-foreground uppercase">Crypto</div>
              <div className="font-semibold text-sm">{hide ? "•••" : fmtUSD(cryptoUsd)}</div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 mt-4">
            <Button variant="hero" asChild><Link to="/app/wallet"><ArrowDownLeft className="h-4 w-4" /> Deposit</Link></Button>
            <Button variant="glass" asChild><Link to="/app/wallet"><ArrowUpRight className="h-4 w-4" /> Withdraw</Link></Button>
          </div>
        </div>
      </motion.div>

      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-bold">Top Gainers</h2>
          <TrendingUp className="h-4 w-4 text-bull" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          {gainers.map((c) => (
            <Link to={`/app/trade/${c.id}`} key={c.id} className="glass rounded-2xl p-3 hover:border-primary/40 transition">
              <div className="flex items-center gap-2 mb-2">
                <img src={c.image} alt={c.name} className="h-6 w-6 rounded-full" />
                <span className="font-semibold text-sm uppercase">{c.symbol}</span>
              </div>
              <div className="text-sm font-bold">{fmtUSD(c.current_price)}</div>
              <div className="text-xs text-bull">{fmtPct(c.price_change_percentage_24h)}</div>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-bold">Top Losers</h2>
          <TrendingDown className="h-4 w-4 text-bear" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          {losers.map((c) => (
            <Link to={`/app/trade/${c.id}`} key={c.id} className="glass rounded-2xl p-3">
              <div className="flex items-center gap-2 mb-2">
                <img src={c.image} alt={c.name} className="h-6 w-6 rounded-full" />
                <span className="font-semibold text-sm uppercase">{c.symbol}</span>
              </div>
              <div className="text-sm font-bold">{fmtUSD(c.current_price)}</div>
              <div className="text-xs text-bear">{fmtPct(c.price_change_percentage_24h)}</div>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-bold">Live Markets</h2>
          <Link to="/app/markets" className="text-xs text-primary">View all</Link>
        </div>
        <div className="space-y-2">
          {prices.slice(0, 8).map((c) => {
            const up = c.price_change_percentage_24h >= 0;
            return (
              <Link to={`/app/trade/${c.id}`} key={c.id} className="glass rounded-2xl p-3 flex items-center gap-3 hover:border-primary/40 transition">
                <img src={c.image} alt={c.name} className="h-9 w-9 rounded-full" />
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm">{c.name}</div>
                  <div className="text-[11px] text-muted-foreground uppercase">{c.symbol}</div>
                </div>
                <Sparkline data={c.sparkline_in_7d?.price || []} positive={up} />
                <div className="text-right">
                  <div className="font-semibold text-sm">{fmtUSD(c.current_price)}</div>
                  <div className={`text-[11px] ${up ? "text-bull" : "text-bear"}`}>{fmtPct(c.price_change_percentage_24h)}</div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {holdings.length > 0 && (
        <section>
          <h2 className="text-lg font-bold mb-3">Your Holdings</h2>
          <div className="space-y-2">
            {holdings.map((h) => {
              const p = priceMap.get(h.coin_id);
              const value = Number(h.amount) * (p?.current_price || 0);
              const pl = (p?.current_price || 0) - Number(h.avg_buy_price);
              const plPct = Number(h.avg_buy_price) > 0 ? (pl / Number(h.avg_buy_price)) * 100 : 0;
              return (
                <Link to={`/app/trade/${h.coin_id}`} key={h.coin_id} className="glass rounded-2xl p-3 flex items-center gap-3">
                  {p && <img src={p.image} className="h-8 w-8 rounded-full" alt={p.name} />}
                  <div className="flex-1">
                    <div className="font-semibold text-sm uppercase">{h.symbol}</div>
                    <div className="text-[11px] text-muted-foreground">{fmtNum(Number(h.amount), 6)}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold text-sm">{fmtUSD(value)}</div>
                    <div className={`text-[11px] ${plPct >= 0 ? "text-bull" : "text-bear"}`}>{fmtPct(plPct)}</div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};

export default Dashboard;
