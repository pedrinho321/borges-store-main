import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { CartProvider } from "@/contexts/CartContext";
import { AuthProvider } from "@/contexts/AuthContext";
import { StoreProvider } from "@/contexts/StoreContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import CartDrawer from "@/components/CartDrawer";
import NewsletterPopup from "@/components/NewsletterPopup";
import FomoPopup from "@/components/FomoPopup";
import ScrollToTop from "@/components/ScrollToTop";
import Index from "./pages/Index";
import CatalogoPage from "./pages/CatalogoPage";
import ProductDetailPage from "./pages/ProductDetailPage";
import LookbookPage from "./pages/LookbookPage";
import AuthPage from "./pages/AuthPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import ContaPage from "./pages/ContaPage";
import WishlistPage from "./pages/WishlistPage";
import CheckoutPage from "./pages/CheckoutPage";
import CheckoutRetornoPage from "./pages/CheckoutRetornoPage";
import AdminLayout from "./pages/admin/AdminLayout";
import AdminProductsPage from "./pages/admin/AdminProductsPage";
import AdminOrdersPage from "./pages/admin/AdminOrdersPage";
import AdminBannersPage from "./pages/admin/AdminBannersPage";
import AdminSettingsPage from "./pages/admin/AdminSettingsPage";
import AdminDashboardPage from "./pages/admin/AdminDashboardPage";
import AdminCouponsPage from "./pages/admin/AdminCouponsPage";
import { TermosPage, PrivacidadePage, TrocasPage } from "./pages/PolicyPages";
import NotFound from "./pages/NotFound";
import { useEffect } from "react";
import { supabase } from "./integrations/supabase/client";

const queryClient = new QueryClient();
// Mini-componente invisível que puxa o Favicon
const CarregadorFavicon = () => {
  useEffect(() => {
    const carregarFavicon = async () => {
      const { data } = await supabase
        .from('store_settings')
        .select('favicon_url')
        .single();

      if (data?.favicon_url) {
        let linkIcone = document.querySelector("link[rel~='icon']") as HTMLLinkElement;
        if (!linkIcone) {
          linkIcone = document.createElement('link');
          linkIcone.rel = 'icon';
          document.head.appendChild(linkIcone);
        }
        linkIcone.href = data.favicon_url;
      }
    };
    carregarFavicon();
  }, []);
  
  return null; // Ele não aparece na tela, só roda a lógica!
};
const App = () => (
  
  <QueryClientProvider client={queryClient}>
    <CarregadorFavicon />
    
    <TooltipProvider>
      <AuthProvider>
        <StoreProvider>
          <CartProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter>
              <ScrollToTop />
              <Header />
              <main className="min-h-screen">
                <Routes>
                  <Route path="/" element={<Index />} />
                  <Route path="/catalogo" element={<CatalogoPage />} />
                  <Route path="/produto/:id" element={<ProductDetailPage />} />
                  <Route path="/lookbook" element={<LookbookPage />} />
                  <Route path="/auth" element={<AuthPage />} />
                  <Route path="/reset-password" element={<ResetPasswordPage />} />
                  <Route path="/conta" element={<ContaPage />} />
                  <Route path="/wishlist" element={<WishlistPage />} />
                  <Route path="/checkout" element={<CheckoutPage />} />
                  <Route path="/checkout/retorno" element={<CheckoutRetornoPage />} />
                  <Route path="/admin" element={<AdminLayout />}>
                    <Route index element={<AdminDashboardPage />} />
                    <Route path="dashboard" element={<AdminDashboardPage />} />
                    <Route path="produtos" element={<AdminProductsPage />} />
                    <Route path="pedidos" element={<AdminOrdersPage />} />
                    <Route path="banners" element={<AdminBannersPage />} />
                    <Route path="cupons" element={<AdminCouponsPage />} />
                    <Route path="configuracoes" element={<AdminSettingsPage />} />
                  </Route>
                  <Route path="/termos" element={<TermosPage />} />
                  <Route path="/privacidade" element={<PrivacidadePage />} />
                  <Route path="/trocas" element={<TrocasPage />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </main>
              <Footer />
              <CartDrawer />
              <WhatsAppButton />
              <NewsletterPopup />
              <FomoPopup />
            </BrowserRouter>
          </CartProvider>
        </StoreProvider>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
