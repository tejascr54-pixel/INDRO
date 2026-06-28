import { motion } from "framer-motion";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

export const CTA = () => {
  const [email, setEmail] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes("@")) {
      toast.error("Please enter a valid email");
      return;
    }
    toast.success("You're on the list. Welcome to INDRO 🚀");
    setEmail("");
  };

  return (
    <section className="py-32 relative">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="relative glass rounded-3xl p-12 md:p-20 text-center overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-secondary/10" />
          <div className="absolute -top-20 left-1/2 -translate-x-1/2 h-60 w-[80%] bg-primary/20 blur-3xl" />

          <div className="relative">
            <h2 className="text-4xl md:text-6xl font-black mb-4">
              Be first on <span className="text-gradient">INDRO.</span>
            </h2>
            <p className="text-muted-foreground text-lg mb-8 max-w-xl mx-auto">
              Join the waitlist for early access, founder pricing on fees, and a free
              mining boost at launch.
            </p>

            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
              <Input
                type="email"
                placeholder="you@futuretrader.io"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-12 bg-background/50 border-primary/30"
              />
              <Button type="submit" variant="hero" size="lg">
                Join Waitlist
              </Button>
            </form>
          </div>
        </motion.div>
      </div>
    </section>
  );
};