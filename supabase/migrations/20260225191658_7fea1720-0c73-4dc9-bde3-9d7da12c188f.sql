
-- Update category constraint: remove perfumes and cuidados
ALTER TABLE public.products DROP CONSTRAINT IF EXISTS products_category_check;
ALTER TABLE public.products ADD CONSTRAINT products_category_check CHECK (category = ANY (ARRAY['roupas','tenis','chinelos','bones','relogios','acessorios']));

-- Delete any existing products with removed categories
DELETE FROM public.products WHERE category IN ('perfumes', 'cuidados');
