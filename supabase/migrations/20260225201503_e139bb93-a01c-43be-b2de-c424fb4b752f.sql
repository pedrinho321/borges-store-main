
-- Create store_settings singleton table
CREATE TABLE public.store_settings (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  store_name text NOT NULL DEFAULT 'Sua Loja',
  logo_url text,
  primary_color text NOT NULL DEFAULT '#c8922a',
  whatsapp_number text NOT NULL DEFAULT '5511999999999',
  contact_email text NOT NULL DEFAULT 'contato@sualoja.com',
  instagram_url text,
  cnpj_or_cpf text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.store_settings ENABLE ROW LEVEL SECURITY;

-- Everyone can read store settings (public branding)
CREATE POLICY "Store settings are publicly readable"
  ON public.store_settings FOR SELECT USING (true);

-- Only admins can update
CREATE POLICY "Admins can update store settings"
  ON public.store_settings FOR UPDATE
  USING (has_role(auth.uid(), 'admin'::app_role));

-- Only admins can insert (for initial seed)
CREATE POLICY "Admins can insert store settings"
  ON public.store_settings FOR INSERT
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Trigger for updated_at
CREATE TRIGGER update_store_settings_updated_at
  BEFORE UPDATE ON public.store_settings
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Seed a default row
INSERT INTO public.store_settings (store_name, primary_color, whatsapp_number, contact_email)
VALUES ('BORGES STORE', '#c8922a', '5511999999999', 'contato@borgesstore.com');
