import HeroBanner from "@/components/HeroBanner";
import ProductCard from "@/components/ProductCard";
import { useFeaturedProducts, useNewArrivals } from "@/hooks/useProducts";
import { useActiveBanners } from "@/hooks/useBanners";
import { menuStructure, buildCatalogUrl } from "@/data/menuStructure";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

const Index = () => {
  const { data: featured, isLoading: loadingFeatured } = useFeaturedProducts();
  const { data: newArrivals, isLoading: loadingNew } = useNewArrivals();
  const { data: midBanners } = useActiveBanners("home_mid");

  return (
    <div>
      <HeroBanner />

      {/* Categories */}
      <section className="container py-12">
        <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-2">
          {menuStructure.map((cat) => (
            <Link
              key={cat.slug}
              to={buildCatalogUrl(cat.slug)}
              className="flex-shrink-0 flex items-center gap-2 bg-secondary hover:bg-surface-hover border border-border rounded px-6 py-3 transition-colors"
            >
              <span className="font-display text-sm uppercase tracking-wider">{cat.label}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured */}
      <section className="container py-8">
        <div className="flex items-center justify-between mb-8">
          <h2 className="font-display text-2xl md:text-3xl font-bold uppercase tracking-wider">Destaques</h2>
          <Link to="/catalogo" className="flex items-center gap-1 text-sm text-primary hover:opacity-80 transition-opacity">
            Ver Tudo <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        {loadingFeatured ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => <div key={i} className="aspect-square bg-secondary rounded animate-pulse" />)}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {featured?.map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))}
          </div>
        )}
      </section>

      {/* Banner mid - dynamic from DB or fallback */}
      {midBanners && midBanners.length > 0 ? (
        <section className="container py-8">
          <div className="relative rounded-lg overflow-hidden">
            <img src={midBanners[0].image_url} alt={midBanners[0].title || ""} className="w-full h-48 md:h-64 object-cover" />
            <div className="absolute inset-0 bg-background/60 flex flex-col items-center justify-center text-center p-8">
              {midBanners[0].title && <p className="text-primary font-display text-sm uppercase tracking-[0.3em] mb-2">{midBanners[0].title}</p>}
              {midBanners[0].subtitle && <h2 className="font-display text-3xl md:text-5xl font-bold uppercase mb-4">{midBanners[0].subtitle}</h2>}
              {midBanners[0].cta_text && (
                <Link to={midBanners[0].cta_href || "/catalogo"} className="inline-block bg-primary text-primary-foreground font-display uppercase tracking-wider px-8 py-3 text-sm font-semibold hover:opacity-90 transition-opacity">
                  {midBanners[0].cta_text}
                </Link>
              )}
            </div>
          </div>
        </section>
      ) : (
        <section className="container py-8">
          <div className="bg-secondary rounded-lg p-8 md:p-16 text-center">
            <p className="text-primary font-display text-sm uppercase tracking-[0.3em] mb-2">Exclusivo</p>
            <h2 className="font-display text-3xl md:text-5xl font-bold uppercase mb-4">Complete o Visual</h2>
            <p className="text-muted-foreground max-w-md mx-auto mb-6">Looks completos selecionados para você. Streetwear com atitude.</p>
            <Link to="/catalogo" className="inline-block bg-primary text-primary-foreground font-display uppercase tracking-wider px-8 py-3 text-sm font-semibold hover:opacity-90 transition-opacity">
              Explorar Looks
            </Link>
          </div>
        </section>
      )}

      {/* New Arrivals */}
      <section className="container py-8">
        <div className="flex items-center justify-between mb-8">
          <h2 className="font-display text-2xl md:text-3xl font-bold uppercase tracking-wider">Lançamentos</h2>
          <Link to="/catalogo" className="flex items-center gap-1 text-sm text-primary hover:opacity-80 transition-opacity">
            Ver Tudo <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        {loadingNew ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => <div key={i} className="aspect-square bg-secondary rounded animate-pulse" />)}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {newArrivals?.map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Index;
