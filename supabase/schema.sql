-- Run this once in the Supabase SQL editor. Do not expose the service role key.
CREATE TABLE IF NOT EXISTS public.purespring_orders (
  id text PRIMARY KEY,
  customer_key text NOT NULL CHECK (length(customer_key) = 64),
  kind text NOT NULL CHECK (kind IN ('retail','bulk')),
  status text NOT NULL DEFAULT 'pending review',
  payload jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS purespring_orders_customer_created_idx
  ON public.purespring_orders (customer_key, created_at DESC);

ALTER TABLE public.purespring_orders ENABLE ROW LEVEL SECURITY;

-- No anonymous or authenticated client access: the Vercel API uses the server-only service role.
REVOKE ALL ON TABLE public.purespring_orders FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.purespring_orders TO service_role;
