import { useEffect, useState } from "react";
import { Bell, Trash2 } from "lucide-react";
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
import { fmtUSD } from "@/lib/format";
import { toast } from "sonner";

interface Alert {
  id: string;
  coin_id: string;
  symbol: string;
  target_price: number;
  direction: string;
  active: boolean;
}

const Alerts = () => {
  const { user } = useAuth();
  const { prices } = usePrices();
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [coinId, setCoinId] = useState("");
  const [target, setTarget] = useState("");
  const [direction, setDirection] = useState<"above" | "below">("above");

  const load = async () => {
    if (!user) return;
    const r = await supabase.from("price_alerts").select("*").eq("user_id", user.id).order("created_at", { ascending: false });
    setAlerts((r.data as any) || []);
  };

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [user]);

  // In-app trigger check
  useEffect(() => {
    if (!alerts.length || !prices.length) return;
    alerts.forEach((a) => {
      if (!a.active) return;
      const p = prices.find((x) => x.id === a.coin_id)?.current_price;
      if (!p) return;
      const hit = a.direction === "above" ? p >= Number(a.target_price) : p <= Number(a.target_price);
      if (hit) {
        toast(`${a.symbol.toUpperCase()} is ${a.direction} ${fmtUSD(Number(a.target_price))}`, {
          description: `Now at ${fmtUSD(p)}`,
        });
        supabase.from("price_alerts").update({ active: false }).eq("id", a.id).then(load);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prices]);

  const create = async () => {
    if (!user || !coinId || !target) return toast.error("Fill all fields");
    const coin = prices.find((p) => p.id === coinId);
    if (!coin) return toast.error("Invalid coin");
    await supabase.from("price_alerts").insert({
      user_id: user.id, coin_id: coinId, symbol: coin.symbol,
      target_price: Number(target), direction,
    });
    toast.success("Alert created");
    setTarget(""); setCoinId("");
    load();
  };

  const remove = async (id: string) => {
    await supabase.from("price_alerts").delete().eq("id", id);
    load();
  };

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">Price Alerts</h1>

      <Dialog>
        <DialogTrigger asChild>
          <Button variant="hero" className="w-full"><Bell className="h-4 w-4" /> Create alert</Button>
        </DialogTrigger>
        <DialogContent className="glass">
          <DialogHeader><DialogTitle>New price alert</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <Label>Coin</Label>
            <Select value={coinId} onValueChange={setCoinId}>
              <SelectTrigger><SelectValue placeholder="Select coin" /></SelectTrigger>
              <SelectContent className="max-h-72">
                {prices.map((p) => (
                  <SelectItem key={p.id} value={p.id}>{p.name} ({p.symbol.toUpperCase()})</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Label>Direction</Label>
            <Select value={direction} onValueChange={(v) => setDirection(v as any)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="above">Above</SelectItem>
                <SelectItem value="below">Below</SelectItem>
              </SelectContent>
            </Select>
            <Label>Target price (USD)</Label>
            <Input type="number" value={target} onChange={(e) => setTarget(e.target.value)} placeholder="0.00" />
          </div>
          <DialogFooter><Button variant="hero" onClick={create}>Create</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="space-y-2">
        {alerts.length === 0 && <p className="text-sm text-muted-foreground">No alerts yet.</p>}
        {alerts.map((a) => {
          const p = prices.find((x) => x.id === a.coin_id)?.current_price;
          return (
            <div key={a.id} className="glass rounded-2xl p-3 flex items-center justify-between">
              <div>
                <div className="font-semibold text-sm uppercase">{a.symbol} {a.direction} {fmtUSD(Number(a.target_price))}</div>
                <div className="text-[11px] text-muted-foreground">
                  Now: {p ? fmtUSD(p) : "—"} · {a.active ? "Active" : "Triggered"}
                </div>
              </div>
              <Button size="icon" variant="glass" onClick={() => remove(a.id)}><Trash2 className="h-4 w-4" /></Button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Alerts;
