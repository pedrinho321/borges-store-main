
DROP POLICY IF EXISTS "Public can read banner images" ON storage.objects;
DROP POLICY IF EXISTS "Admins can upload banner images" ON storage.objects;
DROP POLICY IF EXISTS "Admins can update banner images" ON storage.objects;
DROP POLICY IF EXISTS "Admins can delete banner images" ON storage.objects;

CREATE POLICY "Public can read banner images" ON storage.objects FOR SELECT USING (bucket_id = 'banners-images');
CREATE POLICY "Admins can upload banner images" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'banners-images' AND public.has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can update banner images" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'banners-images' AND public.has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can delete banner images" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'banners-images' AND public.has_role(auth.uid(), 'admin'::app_role));
