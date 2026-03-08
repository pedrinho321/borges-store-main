import { useAuth } from "@/contexts/AuthContext";
import { useWishlist } from "@/hooks/useWishlist";
import ProductCard from "@/components/ProductCard";
import { Link } from "react-router-dom";
import type { Product } from "@/hooks/useProducts";

export default function WishlistPage() {
  const { user } = useAuth();
  const { data: wishlistItems, isLoading } = useWishlist();

  if (!user) {
    return (
      <div className="container py-16 text-center">
        <h1 className="font-display text-3xl font-bold uppercase tracking-wider mb-4">Lista de Desejos</h1>
        <p className="text-muted-foreground mb-4">Faça login para ver seus favoritos.</p>
        <Link to="/auth" className="text-primary hover:underline">Entrar</Link>
      </div>
    );
  }

  if (isLoading) return <div className="container py-16 text-center text-muted-foreground">Carregando...</div>;

  const products = (wishlistItems || [])
    .map((item: any) => item.products)
    .filter(Boolean) as Product[];

  return (
    <div className="container py-8">
      <h1 className="font-display text-3xl font-bold uppercase tracking-wider mb-8">Lista de Desejos</h1>
      {products.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-muted-foreground mb-4">Sua lista de desejos está vazia.</p>
          <Link to="/catalogo" className="text-primary hover:underline">Explorar catálogo</Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {products.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}
