
-- Add detailed_status and tracking_code to orders
ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS detailed_status text NOT NULL DEFAULT 'Pedido Realizado',
  ADD COLUMN IF NOT EXISTS tracking_code text;

-- Drop old review insert policy and create verified-purchase-only policy
DROP POLICY IF EXISTS "Users can create own reviews" ON public.reviews;

CREATE POLICY "Verified buyers can create reviews"
ON public.reviews
FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() = user_id
  AND EXISTS (
    SELECT 1
    FROM public.orders o
    JOIN public.order_items oi ON oi.order_id = o.id
    WHERE o.user_id = auth.uid()
      AND oi.product_id = reviews.product_id
      AND o.detailed_status = 'Entregue'
  )
);
