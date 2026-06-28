export const fmtUSD = (n: number, max = 2) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: max }).format(n);

export const fmtINR = (n: number, max = 2) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: max }).format(n);

export const fmtNum = (n: number, max = 4) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: max }).format(n);

export const fmtPct = (n: number) => `${n >= 0 ? "+" : ""}${n.toFixed(2)}%`;

export const USD_TO_INR = 83;
