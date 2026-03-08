
-- 1. Create get_distinct_cities RPC function
CREATE OR REPLACE FUNCTION public.get_distinct_cities()
 RETURNS TABLE(city text, state text)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $$
  SELECT DISTINCT a.city, a.state
  FROM public.addresses a
  WHERE a.city IS NOT NULL
$$;

-- 2. Create recalculate_order_total function
CREATE OR REPLACE FUNCTION public.recalculate_order_total()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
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

-- 3. Create trigger for recalculating order total
DROP TRIGGER IF EXISTS trg_recalculate_order_total ON public.order_items;
CREATE TRIGGER trg_recalculate_order_total
  AFTER INSERT ON public.order_items
  FOR EACH ROW
  EXECUTE FUNCTION public.recalculate_order_total();

-- 4. Create products-images bucket if not exists
INSERT INTO storage.buckets (id, name, public)
VALUES ('products-images', 'products-images', true)
ON CONFLICT (id) DO NOTHING;

-- 5. Storage RLS: allow public reads
CREATE POLICY "Public read products-images"
ON storage.objects FOR SELECT
USING (bucket_id = 'products-images');

-- 6. Storage RLS: allow authenticated uploads
CREATE POLICY "Authenticated upload products-images"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'products-images');

-- 7. Storage RLS: allow authenticated deletes
CREATE POLICY "Authenticated delete products-images"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'products-images');
