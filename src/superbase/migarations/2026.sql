
-- Profiles table
CREATE TABLE public.profiles (
  id UUID NOT NULL PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  username TEXT UNIQUE,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Profiles viewable by owner" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Profiles insertable by owner" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Profiles updatable by owner" ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- Wallet (fiat balances per user)
CREATE TABLE public.wallets (
  user_id UUID NOT NULL PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  inr_balance NUMERIC(20,2) NOT NULL DEFAULT 100000,
  usd_balance NUMERIC(20,2) NOT NULL DEFAULT 1000,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.wallets ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Wallets owner read" ON public.wallets FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Wallets owner insert" ON public.wallets FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Wallets owner update" ON public.wallets FOR UPDATE USING (auth.uid() = user_id);

-- Crypto holdings
CREATE TABLE public.holdings (
  id UUID NOT NULL PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  coin_id TEXT NOT NULL,
  symbol TEXT NOT NULL,
  amount NUMERIC(30,10) NOT NULL DEFAULT 0,
  avg_buy_price NUMERIC(20,4) NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, coin_id)
);
ALTER TABLE public.holdings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Holdings owner read" ON public.holdings FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Holdings owner insert" ON public.holdings FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Holdings owner update" ON public.holdings FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Holdings owner delete" ON public.holdings FOR DELETE USING (auth.uid() = user_id);

-- Transactions (buy/sell/deposit/withdraw)
CREATE TABLE public.transactions (
  id UUID NOT NULL PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('buy','sell','deposit','withdraw','reward')),
  coin_id TEXT,
  symbol TEXT,
  amount NUMERIC(30,10) NOT NULL DEFAULT 0,
  price NUMERIC(20,4) NOT NULL DEFAULT 0,
  total NUMERIC(20,2) NOT NULL DEFAULT 0,
  currency TEXT NOT NULL DEFAULT 'INR',
  status TEXT NOT NULL DEFAULT 'completed',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Tx owner read" ON public.transactions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Tx owner insert" ON public.transactions FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Price alerts
CREATE TABLE public.price_alerts (
  id UUID NOT NULL PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  coin_id TEXT NOT NULL,
  symbol TEXT NOT NULL,
  target_price NUMERIC(20,4) NOT NULL,
  direction TEXT NOT NULL CHECK (direction IN ('above','below')),
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.price_alerts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Alerts owner read" ON public.price_alerts FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Alerts owner insert" ON public.price_alerts FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Alerts owner update" ON public.price_alerts FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Alerts owner delete" ON public.price_alerts FOR DELETE USING (auth.uid() = user_id);

-- Staking / rewards
CREATE TABLE public.stakes (
  id UUID NOT NULL PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  coin_id TEXT NOT NULL,
  symbol TEXT NOT NULL,
  amount NUMERIC(30,10) NOT NULL,
  apy NUMERIC(6,2) NOT NULL DEFAULT 8.00,
  rewards_earned NUMERIC(30,10) NOT NULL DEFAULT 0,
  last_claim_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  started_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.stakes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Stakes owner read" ON public.stakes FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Stakes owner insert" ON public.stakes FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Stakes owner update" ON public.stakes FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Stakes owner delete" ON public.stakes FOR DELETE USING (auth.uid() = user_id);

-- Auto-create profile + wallet on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email));
  INSERT INTO public.wallets (user_id) VALUES (NEW.id);
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
