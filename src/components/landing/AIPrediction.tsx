import { motion } from "framer-motion";
import { Brain, TrendingUp } from "lucide-react";

export const AIPrediction = () => {
  return (
    <section id="ai" className="py-32 relative overflow-hidden">
      <div className="absolute inset-0 bg-grid opacity-20 [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_70%)]" />
      <div className="container relative grid lg:grid-cols-2 gap-16 items-center">
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
        >
          <div className="text-xs uppercase tracking-[0.3em] text-primary mb-4">Neural Engine</div>
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Markets, <span className="text-gradient">decoded</span> by AI.
          </h2>
          <p className="text-muted-foreground text-lg mb-8">
            Our LSTM forecasting model ingests on-chain flows, sentiment and historical
            price action to give you directional signals with honest confidence scores.
            Never 100%. Always transparent.
          </p>
          <ul className="space-y-3">
            {[
              "Trend detection across 50+ pairs",
              "Confidence intervals on every prediction",
              "Push alerts when signals cross your thresholds",
            ].map((t) => (
              <li key={t} className="flex items-center gap-3 text-sm">
                <span className="h-1.5 w-1.5 rounded-full bg-primary glow-primary" />
                {t}
              </li>
            ))}
          </ul>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="relative"
        >
          <div className="glass rounded-3xl p-8 animate-pulse-glow">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                  <Brain className="h-5 w-5 text-primary-foreground" />
                </div>
                <div>
                  <div className="text-sm font-semibold">BTC / USDT</div>
                  <div className="text-xs text-muted-foreground">Next 24h forecast</div>
                </div>
              </div>
              <div className="text-bull text-sm font-semibold flex items-center gap-1">
                <TrendingUp className="h-4 w-4" /> Bullish
              </div>
            </div>

            {/* Faux chart */}
            <svg viewBox="0 0 400 160" className="w-full h-40 mb-6">
              <defs>
                <linearGradient id="grad" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d="M0,120 C40,110 80,90 120,95 C160,100 200,60 240,55 C280,50 320,30 400,20 L400,160 L0,160 Z"
                fill="url(#grad)"
              />
              <path
                d="M0,120 C40,110 80,90 120,95 C160,100 200,60 240,55 C280,50 320,30 400,20"
                fill="none"
                stroke="hsl(var(--primary))"
                strokeWidth="2"
              />
            </svg>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <div className="text-xs text-muted-foreground uppercase">Confidence</div>
                <div className="text-2xl font-bold text-gradient">73%</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground uppercase">Target</div>
                <div className="text-2xl font-bold">$70.2k</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground uppercase">Horizon</div>
                <div className="text-2xl font-bold">24h</div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};