import { useEffect, useMemo, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Brain, TrendingDown, TrendingUp } from "lucide-react";
import { usePrices, useCoinChart } from "@/hooks/usePrices";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { fmtNum, fmtPct, fmtUSD } from "@/lib/format";
import { toast } from "sonner";

const PriceChart = ({ coinId }: { coinId: string }) => {
  const [days, setDays] = useState(1);
  const { data, loading } = useCoinChart(coinId, days);
  const w = 340;
  const h = 160;

  const { path, area, up } = useMemo(() => {
    if (!data.length) return { path: "", area: "", up: true };
    const prices = data.map((d) => d.price);
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    const range = max - min || 1;
    const step = w / (data.length - 1);
    const points = data.map((d, i) => [i * step, h - ((d.price - min) / range) * h]);
    const path = points.map((p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
    const area = `${path} L ${w},${h} L 0,${h} Z`;
    const up = prices[prices.length - 1] >= prices[0];
    return { path, area, up };
  }, [data]);

  return (
    <div className="glass rounded-2xl p-4">
      <div className="flex gap-2 mb-3">
        {[
          { d: 1, l: "1D" },
          { d: 7, l: "7D" },
          { d: 30, l: "1M" },
          { d: 365, l: "1Y" },
        ].map((o) => (
          <button
            key={o.d}
            onClick={() => setDays(o.d)}
            className={`text-[11px] px-2 py-1 rounded ${days === o.d ? "bg-primary/20 text-primary" : "text-muted-foreground"}`}
          >
            {o.l}
          </button>
        ))}
      </div>
      {loading ? (
        <div className="h-[160px] grid place-items-center text-xs text-muted-foreground">Loading chart…</div>
      ) : (
        <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-[160px]">
          <defs>
            <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={up ? "hsl(var(--bull))" : "hsl(var(--bear))"} stopOpacity="0.4" />
              <stop offset="1" stopColor={up ? "hsl(var(--bull))" : "hsl(var(--bear))"} stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={area} fill="url(#g)" />
          <path d={path} fill="none" stroke={up ? "hsl(var(--bull))" : "hsl(var(--bear))"} strokeWidth="2" />
        </svg>
      )}
    </div>
  );
};

const AiPredictionCard = ({ change24h }: { change24h: number }) => {
  // Simple deterministic mock based on momentum
  const bullish = change24h >= 0;
  const confidence = Math.min(95, Math.max(55, 60 + Math.abs(change24h) * 2));
  return (
    <div className="glass rounded-2xl p-4 border-primary/30">
      <div className="flex items-center gap-2 mb-2">
        <Brain className="h-4 w-4 text-primary" />
        <span className="text-xs uppercase tracking-widest text-muted-foreground">INDRO Neural Engine</span>
      </div>
      <div className="flex items-center gap-3">
        {bullish ? <TrendingUp className="h-6 w-6 text-bull" /> : <TrendingDown className="h-6 w-6 text-bear" />}
        <div>
          <div className="font-bold text-lg">{bullish ? "Bullish next 24h" : "Bearish next 24h"}</div>
          <div className="text-xs text-muted-foreground">Confidence {confidence.toFixed(0)}%</div>
        </div>
      </div>
    </div>
  );
};

const Trade = () => {
  const { coinId } = useParams<{ coinId: string }>();
  const { prices } = usePrices();
  const { user } = useAuth();
  const nav = useNavigate();
  const coin = prices.find((p) => p.id === coinId);

  const [side, setSide] = useState<"buy" | "sell">("buy");
  const [orderType, setOrderType] = useState<"market" | "limit">("market");
  const [usdAmount, setUsdAmount] = useState("");
  const [limitPrice, setLimitPrice] = useState("");
  const [usdBalance, setUsdBalance] = useState(0);
  const [holding, setHolding] = useState<{ amount: number; avg_buy_price: number } | null>(null);
  const [busy, setBusy] = useState(false);

  const refresh = async () => {
    if (!user || !coinId) return;
    const w = await supabase.from("wallets").select("usd_balance").eq("user_id", user.id).single();
    if (w.data) setUsdBalance(Number((w.data as any).usd_balance));
    const h = await supabase.from("holdings").select("amount,avg_buy_price").eq("user_id", user.id).eq("coin_id", coinId).maybeSingle();
    setHolding(h.data ? { amount: Number((h.data as any).amount), avg_buy_price: Number((h.data as any).avg_buy_price) } : null);
  };

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, coinId]);

  if (!coin) {
    return (
      <div className="space-y-3">
        <Link to="/app/markets" className="inline-flex items-center text-sm text-muted-foreground"><ArrowLeft className="h-4 w-4" /> Back</Link>
        <p>Loading…</p>
      </div>
    );
  }

  const execPrice = orderType === "limit" && limitPrice ? Number(limitPrice) : coin.current_price;
  const usd = Number(usdAmount) || 0;
  const qty = execPrice > 0 ? usd / execPrice : 0;

  const submit = async () => {
    if (!user) return;
    if (usd <= 0) return toast.error("Enter an amount");
    if (orderType === "limit" && (!limitPrice || Number(limitPrice) <= 0)) return toast.error("Enter limit price");
    setBusy(true);
    try {
      if (side === "buy") {
        if (usd > usdBalance) return toast.error("Insufficient USD balance");
        // update wallet
        await supabase.from("wallets").update({ usd_balance: usdBalance - usd }).eq("user_id", user.id);
        // upsert holding
        const newAmt = (holding?.amount ?? 0) + qty;
        const newAvg = holding && holding.amount > 0
          ? (holding.amount * holding.avg_buy_price + qty * execPrice) / newAmt
          : execPrice;
        if (holding) {
          await supabase.from("holdings").update({ amount: newAmt, avg_buy_price: newAvg }).eq("user_id", user.id).eq("coin_id", coin.id);
        } else {
          await supabase.from("holdings").insert({ user_id: user.id, coin_id: coin.id, symbol: coin.symbol, amount: newAmt, avg_buy_price: newAvg });
        }
      } else {
        if (!holding || qty > holding.amount) return toast.error("Insufficient holdings");
        await supabase.from("wallets").update({ usd_balance: usdBalance + usd }).eq("user_id", user.id);
        const newAmt = holding.amount - qty;
        if (newAmt <= 0.0000001) {
          await supabase.from("holdings").delete().eq("user_id", user.id).eq("coin_id", coin.id);
        } else {
          await supabase.from("holdings").update({ amount: newAmt }).eq("user_id", user.id).eq("coin_id", coin.id);
        }
      }
      await supabase.from("transactions").insert({
        user_id: user.id,
        type: side,
        coin_id: coin.id,
        symbol: coin.symbol,
        amount: qty,
        price: execPrice,
        total: usd,
        currency: "USD",
      });
      toast.success(`${side === "buy" ? "Bought" : "Sold"} ${fmtNum(qty, 6)} ${coin.symbol.toUpperCase()}`);
      setUsdAmount("");
      refresh();
    } catch (e: any) {
      toast.error(e.message || "Trade failed");
    } finally {
      setBusy(false);
    }
  };

  const up = coin.price_change_percentage_24h >= 0;

  return (
    <div className="space-y-4">
      <button onClick={() => nav(-1)} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> Back
      </button>

      <div className="flex items-center gap-3">
        <img src={coin.image} alt={coin.name} className="h-10 w-10 rounded-full" />
        <div className="flex-1">
          <div className="font-bold text-lg">{coin.name} <span className="text-muted-foreground text-xs uppercase">{coin.symbol}</span></div>
          <div className="text-xs text-muted-foreground">High {fmtUSD(coin.high_24h)} · Low {fmtUSD(coin.low_24h)}</div>
        </div>
        <div className="text-right">
          <div className="text-xl font-black">{fmtUSD(coin.current_price)}</div>
          <div className={`text-xs ${up ? "text-bull" : "text-bear"}`}>{fmtPct(coin.price_change_percentage_24h)}</div>
        </div>
      </div>

      <PriceChart coinId={coin.id} />
      <AiPredictionCard change24h={coin.price_change_percentage_24h} />

      <div className="glass rounded-2xl p-4">
        <Tabs value={side} onValueChange={(v) => setSide(v as any)}>
          <TabsList className="grid grid-cols-2 w-full bg-muted/40">
            <TabsTrigger value="buy" className="data-[state=active]:bg-bull/20 data-[state=active]:text-bull">Buy</TabsTrigger>
            <TabsTrigger value="sell" className="data-[state=active]:bg-bear/20 data-[state=active]:text-bear">Sell</TabsTrigger>
          </TabsList>

          <TabsContent value={side} className="mt-4 space-y-3">
            <div className="flex gap-2">
              {(["market", "limit"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setOrderType(t)}
                  className={`text-xs px-3 py-1 rounded-full uppercase tracking-wider ${orderType === t ? "bg-primary/20 text-primary" : "text-muted-foreground bg-muted/30"}`}
                >
                  {t}
                </button>
              ))}
            </div>

            {orderType === "limit" && (
              <div>
                <Label className="text-xs">Limit price (USD)</Label>
                <Input type="number" inputMode="decimal" value={limitPrice} onChange={(e) => setLimitPrice(e.target.value)} placeholder={String(coin.current_price)} className="mt-1" />
              </div>
            )}

            <div>
              <Label className="text-xs">Amount (USD)</Label>
              <Input type="number" inputMode="decimal" value={usdAmount} onChange={(e) => setUsdAmount(e.target.value)} placeholder="0.00" className="mt-1" />
              <div className="flex gap-2 mt-2">
                {[25, 50, 75, 100].map((p) => (
                  <button
                    key={p}
                    onClick={() => {
                      const max = side === "buy" ? usdBalance : (holding?.amount ?? 0) * coin.current_price;
                      setUsdAmount(((max * p) / 100).toFixed(2));
                    }}
                    className="flex-1 text-xs py-1 rounded bg-muted/30 hover:bg-muted/50"
                  >
                    {p}%
                  </button>
                ))}
              </div>
            </div>

            <div className="text-xs text-muted-foreground space-y-1">
              <div className="flex justify-between"><span>You will receive</span><span>{fmtNum(qty, 6)} {coin.symbol.toUpperCase()}</span></div>
              <div className="flex justify-between"><span>Available</span><span>{side === "buy" ? fmtUSD(usdBalance) : `${fmtNum(holding?.amount ?? 0, 6)} ${coin.symbol.toUpperCase()}`}</span></div>
            </div>

            <Button
              variant="hero"
              size="lg"
              className="w-full"
              disabled={busy}
              onClick={submit}
            >
              {busy ? "Processing…" : `${side === "buy" ? "Buy" : "Sell"} ${coin.symbol.toUpperCase()}`}
            </Button>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Trade;