import { useEffect, useState } from "react";

export interface CoinPrice {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  price_change_percentage_24h: number;
  market_cap: number;
  total_volume: number;
  sparkline_in_7d?: { price: number[] };
  high_24h: number;
  low_24h: number;
}

const URL =
  "https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=30&page=1&sparkline=true&price_change_percentage=24h";

export const usePrices = (intervalMs = 30000) => {
  const [prices, setPrices] = useState<CoinPrice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancel = false;
    const fetchPrices = async () => {
      try {
        const r = await fetch(URL);
        if (!r.ok) throw new Error("Network");
        const data = await r.json();
        if (!cancel) {
          setPrices(data);
          setError(null);
        }
      } catch (e: any) {
        if (!cancel) setError(e.message);
      } finally {
        if (!cancel) setLoading(false);
      }
    };
    fetchPrices();
    const id = setInterval(fetchPrices, intervalMs);
    return () => {
      cancel = true;
      clearInterval(id);
    };
  }, [intervalMs]);

  return { prices, loading, error };
};

export const useCoinChart = (coinId: string, days: number = 1) => {
  const [data, setData] = useState<{ time: number; price: number }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancel = false;
    setLoading(true);
    fetch(`https://api.coingecko.com/api/v3/coins/${coinId}/market_chart?vs_currency=usd&days=${days}`)
      .then((r) => r.json())
      .then((j) => {
        if (cancel) return;
        const points = (j.prices || []).map((p: [number, number]) => ({ time: p[0], price: p[1] }));
        setData(points);
      })
      .finally(() => !cancel && setLoading(false));
    return () => {
      cancel = true;
    };
  }, [coinId, days]);

  return { data, loading };
};