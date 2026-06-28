export const Footer = () => {
  return (
    <footer className="border-t border-border/60 py-12">
      <div className="container flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-md bg-gradient-to-br from-primary to-secondary" />
          <span className="font-bold tracking-[0.2em]">INDRO</span>
        </div>
        <p className="text-xs text-muted-foreground text-center max-w-lg">
          Crypto trading involves risk. INDRO is a product concept — not investment advice.
          Comply with your local regulations.
        </p>
        <div className="text-xs text-muted-foreground">© {new Date().getFullYear()} INDRO</div>
      </div>
    </footer>
  );
};
