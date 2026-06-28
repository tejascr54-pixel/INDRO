import { useEffect, useState } from "react";
import { Coins, Sparkles } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { usePrices } from "@/hooks/usePrices";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { fmtNum, fmtUSD } from "@/lib/format";
import { toast } from "sonner";

interface Stake {
  id: string;
  coin_id: string;
  symbol: string;
  amount: number;
  apy: number;
  rewards_earned: number;
  last_claim_at: string;
  started_at: string;
}

const Rewards = () => {
  const { user } = useAuth();
  const { prices } = usePrices();
  const [stakes, setStakes] = useState<Stake[]>([]);
  const [coinId, setCoinId] = useState<string>("");
  const [amount, setAmount] = useState("");
  const [holdings, setHoldings] = useState<{ coin_id: string; symbol: string; amount: number }[]>([]);

  const load = async () => {
    if (!user) return;
    const s = await supabase.from("stakes").select("*").eq("user_id", user.id);
    setStakes((s.data as any) || []);
    const h = await supabase.from("holdings").select("coin_id,symbol,amount").eq("user_id", user.id);
    setHoldings((h.data as any) || []);
  };

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [user]);

  const liveRewards = (s: Stake) => {
    const seconds = (Date.now() - new Date(s.last_claim_at).getTime()) / 1000;
    const yearly = Number(s.amount) * (Number(s.apy) / 100);
    const earned = (yearly / (365 * 24 * 3600)) * seconds;
    return Number(s.rewards_earned) + earned;
  };

  const startStake = async () => {
    if (!user) return;
    const h = holdings.find((x) => x.coin_id === coinId);
    if (!h) return toast.error("Select a coin you hold");
    const amt = Number(amount);
    if (!amt || amt <= 0 || amt > Number(h.amount)) return toast.error("Invalid amount");
    await supabase.from("stakes").insert({
      user_id: user.id, coin_id: h.coin_id, symbol: h.symbol, amount: amt, apy: 8,
    });
    // lock from holdings
    await supabase.from("holdings").update({ amount: Number(h.amount) - amt }).eq("user_id", user.id).eq("coin_id", h.coin_id);
    toast.success("Staking started");
    setAmount(""); setCoinId("");
    load();
  };

  const claim = async (s: Stake) => {
    if (!user) return;
    const earned = liveRewards(s) - Number(s.rewards_earned);
    const price = prices.find((p) => p.id === s.coin_id)?.current_price || 0;
    await supabase.from("stakes").update({ rewards_earned: Number(s.rewards_earned) + earned, last_claim_at: new Date().toISOString() }).eq("id", s.id);
    // add earned coins back to holdings
    const h = holdings.find((x) => x.coin_id === s.coin_id);
    if (h) {
      await supabase.from("holdings").update({ amount: Number(h.amount) + earned }).eq("user_id", user.id).eq("coin_id", s.coin_id);
    } else {
      await supabase.from("holdings").insert({ user_id: user.id, coin_id: s.coin_id, symbol: s.symbol, amount: earned, avg_buy_price: price });
    }
    await supabase.from("transactions").insert({
      user_id: user.id, type: "reward", coin_id: s.coin_id, symbol: s.symbol,
      amount: earned, price, total: earned * price, currency: "USD",
    });
    toast.success(`Claimed ${fmtNum(earned, 6)} ${s.symbol.toUpperCase()}`);
    load();
  };

  const unstake = async (s: Stake) => {
    if (!user) return;
    const h = holdings.find((x) => x.coin_id === s.coin_id);
    const total = Number(s.amount) + (liveRewards(s) - Number(s.rewards_earned));
    if (h) {
      await supabase.from("holdings").update({ amount: Number(h.amount) + total }).eq("user_id", user.id).eq("coin_id", s.coin_id);
    } else {
      const price = prices.find((p) => p.id === s.coin_id)?.current_price || 0;
      await supabase.from("holdings").insert({ user_id: user.id, coin_id: s.coin_id, symbol: s.symbol, amount: total, avg_buy_price: price });
    }
    await supabase.from("stakes").delete().eq("id", s.id);
    toast.success("Unstaked");
    load();
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Earn</h1>
        <p className="text-sm text-muted-foreground">Stake your crypto for simulated daily rewards.</p>
      </div>

      <div className="glass rounded-2xl p-5 relative overflow-hidden">
        <div className="absolute -top-10 -right-10 h-40 w-40 rounded-full bg-secondary/20 blur-3xl" />
        <div className="relative flex items-center justify-between">
          <div>
            <div className="text-xs uppercase tracking-widest text-muted-foreground">INDRO Earn</div>
            <div className="text-2xl font-black text-gradient mt-1">8% APY</div>
            <div className="text-xs text-muted-foreground">Flexible · Compounds per second</div>
          </div>
          <Sparkles className="h-10 w-10 text-primary animate-pulse-glow rounded-full p-2 bg-primary/10" />
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="hero" className="w-full mt-4">Stake crypto</Button>
          </DialogTrigger>
          <DialogContent className="glass">
            <DialogHeader><DialogTitle>Start staking</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <Label>Coin</Label>
              <Select value={coinId} onValueChange={setCoinId}>
                <SelectTrigger><SelectValue placeholder="Select a held coin" /></SelectTrigger>
                <SelectContent>
                  {holdings.length === 0 && <div className="px-3 py-2 text-xs text-muted-foreground">Buy some crypto first</div>}
                  {holdings.map((h) => (
                    <SelectItem key={h.coin_id} value={h.coin_id}>{h.symbol.toUpperCase()} — {fmtNum(Number(h.amount), 6)}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Label>Amount</Label>
              <Input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} />
            </div>
            <DialogFooter><Button variant="hero" onClick={startStake}>Confirm stake</Button></DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div>
        <h2 className="text-lg font-bold mb-3">Active stakes</h2>
        {stakes.length === 0 ? (
          <p className="text-sm text-muted-foreground">No active stakes. Stake your holdings to start earning.</p>
        ) : (
          <div className="space-y-3">
            {stakes.map((s) => {
              const earned = liveRewards(s);
              const price = prices.find((p) => p.id === s.coin_id)?.current_price || 0;
              return (
                <div key={s.id} className="glass rounded-2xl p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Coins className="h-5 w-5 text-primary" />
                      <div>
                        <div className="font-semibold uppercase">{s.symbol}</div>
                        <div className="text-[11px] text-muted-foreground">{Number(s.apy).toFixed(2)}% APY</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-semibold">{fmtNum(Number(s.amount), 6)}</div>
                      <div className="text-[11px] text-muted-foreground">{fmtUSD(Number(s.amount) * price)}</div>
                    </div>
                  </div>
                  <div className="mt-3 rounded-xl bg-background/40 p-3 flex items-center justify-between">
                    <div>
                      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Earned</div>
                      <div className="text-sm font-bold text-bull">{fmtNum(earned, 8)} {s.symbol.toUpperCase()}</div>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="hero" onClick={() => claim(s)}>Claim</Button>
                      <Button size="sm" variant="glass" onClick={() => unstake(s)}>Unstake</Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Rewards;
