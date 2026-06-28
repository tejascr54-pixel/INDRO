import { motion } from "framer-motion";
import { Wallet, Brain, Zap, Shield, TrendingUp, Coins } from "lucide-react";

const features = [
  {
    icon: TrendingUp,
    title: "Pro-grade trading",
    desc: "Market & limit orders, real-time depth charts, sub-second execution across 180+ pairs.",
  },
  {
    icon: Brain,
    title: "AI predictions",
    desc: "LSTM models surface trend signals with confidence scores — never blind, never overhyped.",
  },
  {
    icon: Wallet,
    title: "UPI in & out",
    desc: "Deposit ₹ from PhonePe, GPay, Paytm. Withdraw to your bank in minutes.",
  },
  {
    icon: Coins,
    title: "Multi-currency wallet",
    desc: "Hold INR, USD, BTC, ETH and 50+ tokens in one secure non-custodial vault.",
  },
  {
    icon: Shield,
    title: "Bank-grade security",
    desc: "2FA, biometrics, encrypted storage and KYC verification baked in from day one.",
  },
  {
    icon: Zap,
    title: "Live everywhere",
    desc: "WebSocket feeds, push price alerts and an in-app market news stream that never sleeps.",
  },
];

export const Features = () => {
  return (
    <section id="features" className="py-32 relative">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="max-w-2xl mb-16"
        >
          <div className="text-xs uppercase tracking-[0.3em] text-primary mb-4">Features</div>
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Everything a modern <span className="text-gradient">trader</span> needs.
          </h2>
          <p className="text-muted-foreground text-lg">
            One app. Spot trading, on-chain wallet, AI signals, and fiat rails. Built mobile-first.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className="group glass rounded-2xl p-8 hover:border-primary/40 transition-all duration-500 hover:-translate-y-1"
            >
              <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20 border border-primary/30 flex items-center justify-center mb-5 group-hover:glow-primary transition-shadow">
                <f.icon className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">{f.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};