-- Add item_type column for 3-level category hierarchy
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS item_type text;
