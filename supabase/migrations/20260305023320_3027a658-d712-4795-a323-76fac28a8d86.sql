
-- Fix banners RLS: change from RESTRICTIVE to PERMISSIVE

DROP POLICY IF EXISTS "Active banners are publicly readable" ON public.banners;
DROP POLICY IF EXISTS "Admins can manage banners" ON public.banners;

-- Public can read active banners (PERMISSIVE)
CREATE POLICY "Active banners are publicly readable"
ON public.banners
FOR SELECT
USING (is_active = true);

-- Admins can do everything (PERMISSIVE)
CREATE POLICY "Admins can manage banners"
ON public.banners
FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));
