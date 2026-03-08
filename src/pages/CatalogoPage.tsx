import { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useProducts, formatPrice, type Product } from "@/hooks/useProducts";
import ProductCard from "@/components/ProductCard";
import CategoryBanner from "@/components/CategoryBanner";
import { SlidersHorizontal, X } from "lucide-react";
import { adminCategories, adminSubcategories, adminItemTypes } from "@/data/menuStructure";

const allSizes = ["P", "M", "G", "GG", "XGG", "38", "39", "40", "41", "42", "43", "44", "46"];

const normalize = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, "-");
const priceRanges = [
  { label: "Até R$ 200", min: 0, max: 200 },
  { label: "R$ 200 - R$ 500", min: 200, max: 500 },
  { label: "R$ 500 - R$ 1.000", min: 500, max: 1000 },
  { label: "Acima de R$ 1.000", min: 1000, max: Infinity },
];

export default function CatalogoPage() {
  const [searchParams] = useSearchParams();
  const queryParam = searchParams.get("q")?.toLowerCase() || "";
  const categoriaParam = searchParams.get("categoria")?.toLowerCase() || "";
  const subcategoriaParam = searchParams.get("subcategoria")?.toLowerCase() || "";
  const tipoParam = searchParams.get("tipo")?.toLowerCase() || "";
  const { data: products, isLoading } = useProducts();

  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [selectedPriceRange, setSelectedPriceRange] = useState<number | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const toggleSize = (size: string) => {
    setSelectedSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
    );
  };

  const filtered = useMemo(() => {
    let result: Product[] = products || [];

    if (queryParam) {
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(queryParam) ||
          p.brand.toLowerCase().includes(queryParam) ||
          (p.description || "").toLowerCase().includes(queryParam)
      );
    }

    if (categoriaParam) {
      result = result.filter((p) => normalize(p.category) === categoriaParam);
    }

    if (subcategoriaParam) {
      result = result.filter((p) => normalize(p.subcategory || "") === subcategoriaParam);
    }

    if (tipoParam) {
      result = result.filter((p) => normalize((p as any).item_type || "") === tipoParam);
    }

    if (selectedSizes.length > 0) {
      result = result.filter((p) =>
        (p.size_options || []).some((s) => selectedSizes.includes(s))
      );
    }

    if (selectedPriceRange !== null) {
      const range = priceRanges[selectedPriceRange];
      result = result.filter((p) => p.price >= range.min && p.price < range.max);
    }

    return result;
  }, [products, categoriaParam, subcategoriaParam, tipoParam, selectedSizes, selectedPriceRange, queryParam]);

  const clearFilters = () => {
    setSelectedSizes([]);
    setSelectedPriceRange(null);
  };

  // Build page title
  const pageTitle = useMemo(() => {
    if (queryParam) return `Busca: "${queryParam}"`;
    const parts: string[] = [];
    if (tipoParam) parts.push(tipoParam);
    if (subcategoriaParam && !tipoParam) parts.push(subcategoriaParam);
    if (categoriaParam && !subcategoriaParam) parts.push(categoriaParam);
    if (parts.length > 0) {
      // Capitalize first letter
      const title = parts.join(" — ");
      return title.charAt(0).toUpperCase() + title.slice(1);
    }
    return "Catálogo";
  }, [queryParam, categoriaParam, subcategoriaParam, tipoParam]);

  return (
    <div className="container py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl md:text-4xl font-bold uppercase tracking-wider">
            {pageTitle}
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            {filtered.length} produto{filtered.length !== 1 ? "s" : ""}
          </p>
        </div>
        <button
          onClick={() => setFiltersOpen(!filtersOpen)}
          className="lg:hidden flex items-center gap-2 text-sm text-foreground border border-border px-4 py-2 rounded"
        >
          <SlidersHorizontal className="w-4 h-4" />
          Filtros
        </button>
      </div>

      <div className="flex gap-8">
        {/* Filters sidebar */}
        <aside
          className={`${
            filtersOpen ? "fixed inset-0 z-50 bg-card p-6 overflow-y-auto" : "hidden"
          } lg:block lg:relative lg:w-64 lg:flex-shrink-0`}
        >
          <div className="flex items-center justify-between mb-6 lg:hidden">
            <h3 className="font-display text-lg font-bold uppercase">Filtros</h3>
            <button onClick={() => setFiltersOpen(false)}><X className="w-6 h-6" /></button>
          </div>

          {/* Sizes */}
          <div className="mb-8">
            <h4 className="font-display text-xs uppercase tracking-wider text-muted-foreground mb-3">Tamanho</h4>
            <div className="flex flex-wrap gap-2">
              {allSizes.map((size) => (
                <button key={size} onClick={() => toggleSize(size)} className={`w-10 h-10 rounded border text-xs font-semibold transition-colors ${selectedSizes.includes(size) ? "bg-primary text-primary-foreground border-primary" : "border-border text-foreground hover:border-primary"}`}>{size}</button>
              ))}
            </div>
          </div>

          {/* Price */}
          <div className="mb-8">
            <h4 className="font-display text-xs uppercase tracking-wider text-muted-foreground mb-3">Faixa de Preço</h4>
            <div className="space-y-2">
              {priceRanges.map((range, i) => (
                <button key={i} onClick={() => setSelectedPriceRange(selectedPriceRange === i ? null : i)} className={`block text-sm transition-colors ${selectedPriceRange === i ? "text-primary font-semibold" : "text-foreground hover:text-primary"}`}>{range.label}</button>
              ))}
            </div>
          </div>

          {(selectedSizes.length > 0 || selectedPriceRange !== null) && (
            <button onClick={clearFilters} className="text-sm text-destructive hover:underline">Limpar Filtros</button>
          )}

          {filtersOpen && (
            <button onClick={() => setFiltersOpen(false)} className="lg:hidden mt-6 w-full bg-primary text-primary-foreground font-display uppercase tracking-wider py-3 rounded text-sm font-semibold">
              Ver Resultados ({filtered.length})
            </button>
          )}
        </aside>

        {/* Products grid */}
        <div className="flex-1">
          {categoriaParam && <CategoryBanner category={categoriaParam} />}
          {isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {[...Array(6)].map((_, i) => <div key={i} className="aspect-square bg-secondary rounded animate-pulse" />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-muted-foreground">Nenhum produto encontrado.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
              {filtered.map((product, i) => (
                <ProductCard key={product.id} product={product} index={i} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
