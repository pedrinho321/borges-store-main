
ALTER TABLE public.products ADD CONSTRAINT products_category_check 
  CHECK (category = ANY (ARRAY['Vestuário', 'Acessórios', 'Calçados', 'Perfumaria', 'Itens Utilitários']));
