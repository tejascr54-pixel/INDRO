import { useState } from "react";
import { Link } from "react-router-dom";
import { Search } from "lucide-react";
import { usePrices } from "@/hooks/usePrices";
import { Input } from "@/components/ui/input";
import { Sparkline } from "@/components/app/Sparkline";
import { fmtPct, fmtUSD } from "@/lib/format";

const Markets = () => {
  const { prices, loading } = usePrices();
  const [q, setQ] = useState("");
  const filtered = prices.filter(
    (c) => c.name.toLowerCase().includes(q.toLowerCase()) || c.symbol.toLowerCase().includes(q.toLowerCase()),
  );

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Markets</h1>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search coins…" className="pl-9 bg-card/50" />
      </div>

      {loading && <p className="text-sm text-muted-foreground">Loading live prices…</p>}

      <div className="space-y-2">
        {filtered.map((c) => {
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
    </div>
  );
};

export default Markets;
