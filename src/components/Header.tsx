import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, ShoppingBag, Menu, Heart, User, Shield } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";
import { useStore } from "@/contexts/StoreContext";
import { motion, AnimatePresence } from "framer-motion";
import DesktopMegaMenu from "@/components/MegaMenu";
import MobileMenu from "@/components/MobileMenu";

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const { setIsOpen, totalItems } = useCart();
  const { user, isAdmin } = useAuth();
  const { settings } = useStore();
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/catalogo?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setSearchQuery("");
    }
  };

  const brandName = settings.store_name;

  return (
    <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-md border-b border-border">
      <div className="bg-primary text-primary-foreground text-center py-1.5 text-xs font-body tracking-wider uppercase">
        Frete grátis para compras acima de R$ 299
      </div>

      <div className="container flex items-center justify-between h-16">
        <button onClick={() => setMobileOpen(true)} className="lg:hidden text-foreground" aria-label="Menu"><Menu className="w-6 h-6" /></button>

        <Link to="/" className="flex items-center gap-2">
          {settings.logo_url && (
            <img src={settings.logo_url} alt={settings.store_name} className="h-8 w-auto object-contain" />
          )}
          <span className="font-display text-2xl md:text-3xl font-bold tracking-wider text-foreground">
            {brandName}<span className="text-primary">.</span>
          </span>
        </Link>

        <DesktopMegaMenu />

        <div className="flex items-center gap-4">
          <button onClick={() => setSearchOpen(!searchOpen)} className="text-foreground hover:text-primary transition-colors" aria-label="Buscar"><Search className="w-5 h-5" /></button>
          <Link to="/wishlist" className="hidden md:block text-foreground hover:text-primary transition-colors"><Heart className="w-5 h-5" /></Link>
          
          {user ? (
            <Link to="/conta" className="hidden md:block text-foreground hover:text-primary transition-colors"><User className="w-5 h-5" /></Link>
          ) : (
            <Link to="/auth" className="hidden md:block text-foreground hover:text-primary transition-colors"><User className="w-5 h-5" /></Link>
          )}

          {isAdmin && (
            <Link to="/admin/produtos" className="hidden md:block text-primary hover:opacity-80 transition-opacity"><Shield className="w-5 h-5" /></Link>
          )}

          <button onClick={() => setIsOpen(true)} className="relative text-foreground hover:text-primary transition-colors" aria-label="Carrinho">
            <ShoppingBag className="w-5 h-5" />
            {totalItems > 0 && (
              <span className="absolute -top-2 -right-2 w-5 h-5 bg-primary text-primary-foreground text-xs rounded-full flex items-center justify-center font-semibold">{totalItems}</span>
            )}
          </button>
        </div>
      </div>

      {/* Search bar */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="border-t border-border overflow-hidden">
            <form onSubmit={handleSearch} className="container py-4">
              <input autoFocus value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Buscar produtos..." className="w-full bg-transparent text-foreground text-lg font-body placeholder:text-muted-foreground outline-none" />
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile drawer */}
      <MobileMenu open={mobileOpen} onClose={() => setMobileOpen(false)} />
    </header>
  );
}
