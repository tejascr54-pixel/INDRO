import { useEffect, useState } from "react";
import { ArrowDownLeft, ArrowUpRight, Copy } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { fmtINR, fmtUSD } from "@/lib/format";
import { toast } from "sonner";

interface Tx {
  id: string;
  type: string;
  symbol: string | null;
  amount: number;
  total: number;
  currency: string;
  created_at: string;
}

// Deterministic fake address per user (demo only)
const fakeAddress = (uid: string) => "bc1q" + uid.replace(/-/g, "").slice(0, 36);

const Wallet = () => {
  const { user } = useAuth();
  const [wallet, setWallet] = useState<{ inr_balance: number; usd_balance: number } | null>(null);
  const [txs, setTxs] = useState<Tx[]>([]);
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState<"INR" | "USD">("INR");

  const load = async () => {
    if (!user) return;
    const w = await supabase.from("wallets").select("inr_balance,usd_balance").eq("user_id", user.id).single();
    if (w.data) setWallet(w.data as any);
    const t = await supabase.from("transactions").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(30);
    setTxs((t.data as any) || []);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleMove = async (type: "deposit" | "withdraw") => {
    if (!user || !wallet) return;
    const amt = Number(amount);
    if (!amt || amt <= 0) return toast.error("Enter a valid amount");
    const field = currency === "INR" ? "inr_balance" : "usd_balance";
    const current = currency === "INR" ? wallet.inr_balance : wallet.usd_balance;
    const next = type === "deposit" ? current + amt : current - amt;
    if (next < 0) return toast.error("Insufficient balance");
    const update = field === "inr_balance" ? { inr_balance: next } : { usd_balance: next };
    await supabase.from("wallets").update(update).eq("user_id", user.id);
    await supabase.from("transactions").insert({
      user_id: user.id, type, amount: amt, total: amt, currency, symbol: currency,
    });
    toast.success(`${type === "deposit" ? "Deposited" : "Withdrew"} ${currency === "INR" ? fmtINR(amt, 0) : fmtUSD(amt)}`);
    setAmount("");
    load();
  };

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">Wallet</h1>

      <div className="grid grid-cols-2 gap-3">
        <div className="glass rounded-2xl p-4">
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground">INR balance</div>
          <div className="text-lg font-bold mt-1">{fmtINR(wallet?.inr_balance ?? 0, 0)}</div>
        </div>
        <div className="glass rounded-2xl p-4">
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground">USD balance</div>
          <div className="text-lg font-bold mt-1">{fmtUSD(wallet?.usd_balance ?? 0)}</div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="hero" size="lg"><ArrowDownLeft className="h-4 w-4" /> Deposit</Button>
          </DialogTrigger>
          <DialogContent className="glass">
            <DialogHeader><DialogTitle>Deposit funds</DialogTitle></DialogHeader>
            <Tabs value={currency} onValueChange={(v) => setCurrency(v as any)}>
              <TabsList className="grid grid-cols-2 w-full bg-muted/40">
                <TabsTrigger value="INR">INR (UPI)</TabsTrigger>
                <TabsTrigger value="USD">USD (Wire)</TabsTrigger>
              </TabsList>
              <TabsContent value={currency} className="mt-4 space-y-3">
                <Label>Amount</Label>
                <Input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" />
                <p className="text-xs text-muted-foreground">Demo only — funds added instantly to your simulated wallet.</p>
              </TabsContent>
            </Tabs>
            <DialogFooter>
              <Button variant="hero" onClick={() => handleMove("deposit")}>Confirm deposit</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog>
          <DialogTrigger asChild>
            <Button variant="glass" size="lg"><ArrowUpRight className="h-4 w-4" /> Withdraw</Button>
          </DialogTrigger>
          <DialogContent className="glass">
            <DialogHeader><DialogTitle>Withdraw funds</DialogTitle></DialogHeader>
            <Tabs value={currency} onValueChange={(v) => setCurrency(v as any)}>
              <TabsList className="grid grid-cols-2 w-full bg-muted/40">
                <TabsTrigger value="INR">INR</TabsTrigger>
                <TabsTrigger value="USD">USD</TabsTrigger>
              </TabsList>
              <TabsContent value={currency} className="mt-4 space-y-3">
                <Label>Amount</Label>
                <Input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" />
              </TabsContent>
            </Tabs>
            <DialogFooter>
              <Button variant="hero" onClick={() => handleMove("withdraw")}>Confirm withdraw</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="glass rounded-2xl p-4">
        <div className="text-xs uppercase tracking-wider text-muted-foreground mb-2">Your BTC deposit address</div>
        <div className="flex items-center gap-2">
          <code className="text-xs flex-1 break-all bg-background/50 rounded p-2">{user ? fakeAddress(user.id) : ""}</code>
          <Button
            size="icon"
            variant="glass"
            onClick={() => {
              if (user) {
                navigator.clipboard.writeText(fakeAddress(user.id));
                toast.success("Address copied");
              }
            }}
          >
            <Copy className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div>
        <h2 className="text-lg font-bold mb-3">Transaction history</h2>
        {txs.length === 0 ? (
          <p className="text-sm text-muted-foreground">No transactions yet.</p>
        ) : (
          <div className="space-y-2">
            {txs.map((t) => {
              const positive = t.type === "deposit" || t.type === "sell" || t.type === "reward";
              return (
                <div key={t.id} className="glass rounded-2xl p-3 flex items-center justify-between">
                  <div>
                    <div className="text-sm font-semibold capitalize">{t.type} {t.symbol?.toUpperCase()}</div>
                    <div className="text-[11px] text-muted-foreground">{new Date(t.created_at).toLocaleString()}</div>
                  </div>
                  <div className={`text-sm font-semibold ${positive ? "text-bull" : "text-bear"}`}>
                    {positive ? "+" : "-"}{t.currency === "INR" ? fmtINR(Number(t.total), 0) : fmtUSD(Number(t.total))}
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

export default Wallet;
