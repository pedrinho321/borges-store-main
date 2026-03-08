
-- 1. Role enum and user_roles table (security best practice)
CREATE TYPE public.app_role AS ENUM ('admin', 'customer');

CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL DEFAULT 'customer',
  UNIQUE (user_id, role)
);
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

CREATE POLICY "Users can read own roles" ON public.user_roles
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

-- 2. Profiles table
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  email TEXT,
  cpf TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own profile" ON public.profiles
  FOR SELECT TO authenticated USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE TO authenticated USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON public.profiles
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);

-- 3. Products table
CREATE TABLE public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  brand TEXT NOT NULL DEFAULT 'BORGES',
  description TEXT,
  price NUMERIC(10,2) NOT NULL,
  original_price NUMERIC(10,2),
  stock_quantity INTEGER NOT NULL DEFAULT 0,
  category TEXT NOT NULL CHECK (category IN ('roupas', 'tenis', 'chinelos', 'acessorios', 'cuidados')),
  subcategory TEXT,
  size_options TEXT[] DEFAULT '{}',
  color_options TEXT[] DEFAULT '{}',
  image_urls TEXT[] DEFAULT '{}',
  is_featured BOOLEAN NOT NULL DEFAULT false,
  is_new_arrival BOOLEAN NOT NULL DEFAULT false,
  rating NUMERIC(2,1) NOT NULL DEFAULT 0,
  review_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Products are publicly readable" ON public.products
  FOR SELECT USING (true);
CREATE POLICY "Admins can insert products" ON public.products
  FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update products" ON public.products
  FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete products" ON public.products
  FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- 4. Orders table
CREATE TABLE public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  total_amount NUMERIC(10,2) NOT NULL,
  payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'approved', 'rejected')),
  delivery_status TEXT NOT NULL DEFAULT 'Pendente' CHECK (delivery_status IN ('Pendente', 'Em Separação', 'Enviado', 'Entregue')),
  mercado_pago_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own orders" ON public.orders
  FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can create own orders" ON public.orders
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admins can read all orders" ON public.orders
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update orders" ON public.orders
  FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- 5. Order Items table
CREATE TABLE public.order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id),
  quantity INTEGER NOT NULL DEFAULT 1,
  price_at_time NUMERIC(10,2) NOT NULL,
  selected_size TEXT
);
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own order items" ON public.order_items
  FOR SELECT TO authenticated USING (
    EXISTS (SELECT 1 FROM public.orders WHERE orders.id = order_items.order_id AND orders.user_id = auth.uid())
  );
CREATE POLICY "Users can insert own order items" ON public.order_items
  FOR INSERT TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM public.orders WHERE orders.id = order_items.order_id AND orders.user_id = auth.uid())
  );
CREATE POLICY "Admins can read all order items" ON public.order_items
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- 6. Reviews table
CREATE TABLE public.reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  image_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Reviews are publicly readable" ON public.reviews
  FOR SELECT USING (true);
CREATE POLICY "Users can create own reviews" ON public.reviews
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own reviews" ON public.reviews
  FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- 7. Wishlist table
CREATE TABLE public.wishlist (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, product_id)
);
ALTER TABLE public.wishlist ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own wishlist" ON public.wishlist
  FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can add to own wishlist" ON public.wishlist
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can remove from own wishlist" ON public.wishlist
  FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- 8. Banners table
CREATE TABLE public.banners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT,
  subtitle TEXT,
  cta_text TEXT,
  cta_href TEXT,
  image_url TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  start_date TIMESTAMPTZ,
  end_date TIMESTAMPTZ,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.banners ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Active banners are publicly readable" ON public.banners
  FOR SELECT USING (is_active = true);
CREATE POLICY "Admins can manage banners" ON public.banners
  FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- 9. Newsletter subscribers
CREATE TABLE public.newsletter_subscribers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can subscribe" ON public.newsletter_subscribers
  FOR INSERT WITH CHECK (true);
CREATE POLICY "Admins can read subscribers" ON public.newsletter_subscribers
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- 10. Auto-create profile + customer role on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', ''), NEW.email);
  
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'customer');
  
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 11. Updated_at trigger function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_products_updated_at
  BEFORE UPDATE ON public.products FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 12. Function to update product rating/review count
CREATE OR REPLACE FUNCTION public.update_product_rating()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _product_id UUID;
BEGIN
  _product_id := COALESCE(NEW.product_id, OLD.product_id);
  UPDATE public.products SET
    rating = COALESCE((SELECT ROUND(AVG(rating)::numeric, 1) FROM public.reviews WHERE product_id = _product_id), 0),
    review_count = (SELECT COUNT(*) FROM public.reviews WHERE product_id = _product_id)
  WHERE id = _product_id;
  RETURN NULL;
END;
$$;

CREATE TRIGGER update_rating_on_review
  AFTER INSERT OR UPDATE OR DELETE ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION public.update_product_rating();

-- 13. Storage buckets
INSERT INTO storage.buckets (id, name, public) VALUES ('products-images', 'products-images', true);
INSERT INTO storage.buckets (id, name, public) VALUES ('banners-images', 'banners-images', true);
INSERT INTO storage.buckets (id, name, public) VALUES ('reviews-images', 'reviews-images', true);

-- Storage policies
CREATE POLICY "Product images publicly readable" ON storage.objects FOR SELECT USING (bucket_id = 'products-images');
CREATE POLICY "Admins can upload product images" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'products-images' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update product images" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'products-images' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete product images" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'products-images' AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Banner images publicly readable" ON storage.objects FOR SELECT USING (bucket_id = 'banners-images');
CREATE POLICY "Admins can upload banner images" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'banners-images' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete banner images" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'banners-images' AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Review images publicly readable" ON storage.objects FOR SELECT USING (bucket_id = 'reviews-images');
CREATE POLICY "Users can upload review images" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'reviews-images');

-- 14. Seed products data
INSERT INTO public.products (name, brand, description, price, original_price, stock_quantity, category, subcategory, size_options, color_options, image_urls, is_featured, is_new_arrival, rating, review_count) VALUES
('Moletom Oversized Essential', 'BORGES', 'Moletom oversized em algodão premium 400g com acabamento peluciado. Corte drop shoulder para silhueta moderna e confortável. Perfeito para o dia a dia urbano.', 289.90, 349.90, 23, 'roupas', 'Moletons', ARRAY['P','M','G','GG'], ARRAY['Oliva','Preto','Cinza'], ARRAY[]::text[], true, true, 4.8, 124),
('Calça Cargo Tactical', 'BORGES', 'Calça cargo com bolsos utilitários e ajuste no tornozelo. Tecido ripstop resistente com stretch para mobilidade. Design tático urbano.', 259.90, NULL, 15, 'roupas', 'Calças', ARRAY['38','40','42','44','46'], ARRAY['Preto','Verde Militar'], ARRAY[]::text[], true, false, 4.6, 89),
('Air Urban Runner', 'Nike', 'Tênis com tecnologia Air Max para amortecimento superior. Upper em mesh respirável com detalhes em couro sintético. Solado com câmara de ar visível.', 899.90, 1099.90, 8, 'tenis', 'Lifestyle', ARRAY['38','39','40','41','42','43','44'], ARRAY['Preto/Branco'], ARRAY[]::text[], true, true, 4.9, 256),
('Relógio Seiko Mod Black Gold', 'Seiko Custom', 'Relógio Seiko customizado com mostrador preto sunburst e ponteiros dourados. Caixa de aço inoxidável 42mm. Pulseira de couro legítimo. Movimento automático Seiko NH35.', 2499.90, NULL, 3, 'acessorios', 'Relógios', ARRAY['Único'], ARRAY['Preto/Dourado'], ARRAY[]::text[], true, false, 5.0, 47),
('Creme Corporal Noir Intense', 'BORGES Care', 'Creme corporal de luxo com notas de oud, âmbar e baunilha negra. Fórmula com manteiga de karité e óleo de argan para hidratação profunda por 48h.', 189.90, NULL, 30, 'cuidados', 'Corpo', ARRAY['200ml'], ARRAY[]::text[], ARRAY[]::text[], false, true, 4.7, 63),
('Chinelo Premium Couro', 'BORGES', 'Chinelo em couro legítimo com palmilha anatômica e solado antiderrapante. Acabamento premium com costuras reforçadas. Conforto e estilo para qualquer ocasião.', 149.90, NULL, 42, 'chinelos', 'Premium', ARRAY['39','40','41','42','43','44'], ARRAY['Marrom','Preto'], ARRAY[]::text[], false, false, 4.5, 98),
('Polo Classic Fit', 'Lacoste', 'Polo clássica em petit piqué de algodão. Corte classic fit com gola e punhos canelados. Crocodilo bordado icônico no peito.', 599.90, NULL, 18, 'roupas', 'Polos', ARRAY['P','M','G','GG'], ARRAY['Branco','Preto','Marinho'], ARRAY[]::text[], true, false, 4.8, 312),
('RS-X Street', 'Puma', 'Tênis chunky inspirado no design dos anos 80. Entressola em EVA para amortecimento responsivo. Upper em mesh e camurça. Estilo retrô-futurista.', 699.90, 849.90, 12, 'tenis', 'Chunky', ARRAY['38','39','40','41','42','43'], ARRAY['Cinza/Branco'], ARRAY[]::text[], false, true, 4.4, 145),
('Camiseta Oversized Essential', 'BORGES', 'Camiseta oversized em algodão pima 30.1 com gramatura premium. Costura reforçada e etiqueta em tecido. Caimento solto e confortável.', 129.90, NULL, 56, 'roupas', 'Camisetas', ARRAY['P','M','G','GG','XGG'], ARRAY['Preto','Branco','Cinza'], ARRAY[]::text[], false, false, 4.6, 478),
('Eau de Parfum Noir Absolu', 'BORGES Care', 'Eau de parfum masculino com notas de topo de bergamota e pimenta preta. Coração de couro e íris. Base de oud, âmbar e musk. Fixação de 12h+.', 349.90, NULL, 20, 'cuidados', 'Perfumaria', ARRAY['100ml'], ARRAY[]::text[], ARRAY[]::text[], true, true, 4.9, 87),
('Jogger Premium Twill', 'BORGES', 'Jogger em sarja premium com elastano. Cós elástico com cordão e punhos canelados. Bolsos laterais e traseiro. Peça coringa para looks casuais.', 219.90, NULL, 34, 'roupas', 'Calças', ARRAY['P','M','G','GG'], ARRAY['Bege','Preto','Cinza'], ARRAY[]::text[], false, true, 4.5, 203),
('Moletom Oversized Cloud', 'BORGES', 'Moletom oversized em algodão felpado 450g. Capuz duplo forrado com cordão. Bolso canguru frontal. O conforto de uma nuvem com atitude urbana.', 299.90, NULL, 27, 'roupas', 'Moletons', ARRAY['P','M','G','GG'], ARRAY['Cinza Mescla','Preto','Off-White'], ARRAY[]::text[], false, false, 4.7, 167);
