const coins = [
  { s: "BTC", p: "67,420.18", c: "+2.41%", up: true },
  { s: "ETH", p: "3,512.07", c: "+1.18%", up: true },
  { s: "SOL", p: "168.92", c: "-0.84%", up: false },
  { s: "BNB", p: "598.40", c: "+0.32%", up: true },
  { s: "XRP", p: "0.5821", c: "+3.12%", up: true },
  { s: "ADA", p: "0.4471", c: "-1.07%", up: false },
  { s: "DOGE", p: "0.1583", c: "+5.62%", up: true },
  { s: "AVAX", p: "38.21", c: "-0.45%", up: false },
];

export const Ticker = () => {
  const items = [...coins, ...coins];
  return (
    <div className="relative border-y border-border/60 bg-card/30 overflow-hidden">
      <div className="flex animate-marquee whitespace-nowrap py-4">
        {items.map((c, i) => (
          <div key={i} className="flex items-center gap-3 px-8 text-sm">
            <span className="font-semibold tracking-wider">{c.s}</span>
            <span className="text-muted-foreground">${c.p}</span>
            <span className={c.up ? "text-bull" : "text-bear"}>{c.c}</span>
            <span className="h-1.5 w-1.5 rounded-full bg-border ml-4" />
          </div>
        ))}
      </div>
    </div>
  );
};