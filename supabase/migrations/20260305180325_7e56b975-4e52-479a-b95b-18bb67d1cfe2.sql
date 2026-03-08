
-- FIX 1: Remove the overly permissive "Anyone can read cities" policy
DROP POLICY IF EXISTS "Anyone can read cities" ON public.addresses;

-- Create a security definer function that returns ONLY city/state (no PII)
CREATE OR REPLACE FUNCTION public.get_distinct_cities()
RETURNS TABLE(city text, state text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT DISTINCT a.city, a.state
  FROM public.addresses a
  WHERE a.city IS NOT NULL
$$;

-- FIX 3: Server-side order total recalculation
-- Function that recalculates order total from actual product prices
CREATE OR REPLACE FUNCTION public.recalculate_order_total()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _total numeric;
BEGIN
  SELECT COALESCE(SUM(p.price * oi.quantity), 0)
  INTO _total
  FROM public.order_items oi
  JOIN public.products p ON p.id = oi.product_id
  WHERE oi.order_id = NEW.order_id;

  UPDATE public.orders
  SET total_amount = _total
  WHERE id = NEW.order_id;

  RETURN NEW;
END;
$$;

-- Trigger: recalculate after each order_item insert
CREATE TRIGGER trg_recalculate_order_total
AFTER INSERT ON public.order_items
FOR EACH ROW
EXECUTE FUNCTION public.recalculate_order_total();
