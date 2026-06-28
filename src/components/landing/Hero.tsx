import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles } from "lucide-react";
import heroImg from "@/assets/hero-crystal.jpg";

export const Hero = () => {
  return (
    <section className="relative min-h-screen flex items-center pt-24 overflow-hidden">
      <div className="absolute inset-0 bg-grid opacity-40 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_70%)]" />
      <div className="absolute -top-40 -left-40 h-[500px] w-[500px] rounded-full bg-secondary/20 blur-3xl" />
      <div className="absolute -bottom-40 -right-40 h-[500px] w-[500px] rounded-full bg-primary/20 blur-3xl" />

      <div className="container relative z-10 grid lg:grid-cols-2 gap-12 items-center py-20">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-xs uppercase tracking-widest mb-6">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            <span>AI-powered • On-chain • UPI ready</span>
          </div>

          <h1 className="text-5xl md:text-6xl lg:text-7xl font-black leading-[0.95] mb-6">
            Trade the future
            <br />
            <span className="text-gradient">on a single chain.</span>
          </h1>

          <p className="text-lg text-muted-foreground mb-8 max-w-xl">
            INDRO is the next-generation mobile crypto exchange. Lightning-fast trades,
            AI market predictions, and instant UPI deposits — all in a wallet you actually own.
          </p>

          <div className="flex flex-wrap gap-4">
            <Button variant="hero" size="xl" asChild>
              <Link to="/auth">
                Launch App
                <ArrowRight />
              </Link>
            </Button>
            <Button variant="glass" size="xl" asChild>
              <a href="#features">Watch Demo</a>
            </Button>
          </div>

          <div className="mt-10 flex gap-8">
            {[
              { v: "180+", l: "Coins listed" },
              { v: "0.05%", l: "Maker fee" },
              { v: "24/7", l: "Live markets" },
            ].map((s) => (
              <div key={s.l}>
                <div className="text-2xl font-bold text-gradient">{s.v}</div>
                <div className="text-xs text-muted-foreground uppercase tracking-wider">{s.l}</div>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.2 }}
          className="relative"
        >
          <div className="absolute inset-0 bg-gradient-to-tr from-primary/30 to-secondary/30 blur-3xl rounded-full" />
          <img
            src={heroImg}
            alt="INDRO crypto trading crystal hero"
            width={1536}
            height={1536}
            className="relative z-10 w-full max-w-lg mx-auto animate-float drop-shadow-[0_20px_60px_hsl(187_100%_50%/0.3)]"
          />
        </motion.div>
      </div>
    </section>
  );
};