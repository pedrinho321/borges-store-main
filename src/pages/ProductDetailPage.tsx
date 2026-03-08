import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useProduct, useRelatedProducts, formatPrice, categoryVariations } from "@/hooks/useProducts";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";
import { useWishlist } from "@/hooks/useWishlist";
import ProductCard from "@/components/ProductCard";
import ReviewSection from "@/components/ReviewSection";
import { ChevronLeft, Heart, Minus, Plus, Truck, Ruler, Sparkles } from "lucide-react";
import VirtualFittingRoom from "@/components/VirtualFittingRoom";
import { motion } from "framer-motion";
import { toast } from "sonner";

export default function ProductDetailPage() {
  const { id } = useParams();
  const { data: product, isLoading } = useProduct(id);
  const { addItem } = useCart();
  const { user } = useAuth();
  const { isInWishlist, addToWishlist, removeFromWishlist } = useWishlist();
  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [cep, setCep] = useState("");
  const [shippingResult, setShippingResult] = useState<string | null>(null);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [fittingRoomOpen, setFittingRoomOpen] = useState(false);
  const [activeImage, setActiveImage] = useState(0);

  const { data: related } = useRelatedProducts(
    product?.id || "",
    product?.category || ""
  );

  if (isLoading) {
    return <div className="container py-20 text-center text-muted-foreground">Carregando...</div>;
  }

  if (!product) {
    return (
      <div className="container py-20 text-center">
        <p className="text-muted-foreground">Produto não encontrado.</p>
        <Link to="/catalogo" className="text-primary mt-4 inline-block">Voltar ao catálogo</Link>
      </div>
    );
  }

  const images = product.image_urls?.length ? product.image_urls : ["/placeholder.svg"];
  const inWishlist = user ? isInWishlist(product.id) : false;
  const variation = categoryVariations[product.category];
  const variationLabel = variation?.label || "Tamanho";

  const handleAddToCart = () => {
    if ((product.size_options || []).length > 0 && !selectedSize) {
      toast.error(`Selecione ${variationLabel.toLowerCase()}`);
      return;
    }
    const size = selectedSize || "Único";
    for (let i = 0; i < quantity; i++) {
      addItem(product, size);
    }
    toast.success("Adicionado à sacola!");
  };

  const handleCalcShipping = () => {
    if (cep.length >= 8) {
      setShippingResult("Entrega em 3-7 dias úteis • R$ 14,90");
    }
  };

  const handleWishlistToggle = () => {
    if (!user) {
      toast.error("Faça login para favoritar");
      return;
    }
    if (inWishlist) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product.id);
    }
  };

  const hasDiscount = product.original_price && product.original_price > product.price;

  return (
    <div className="container py-6">
      <Link to="/catalogo" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6">
        <ChevronLeft className="w-4 h-4" /> Voltar
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16">
        {/* Image Gallery */}
        <div>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="aspect-square rounded-lg overflow-hidden bg-secondary mb-3">
            <img src={images[activeImage]} alt={product.name} className="w-full h-full object-cover" />
          </motion.div>
          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto scrollbar-hide">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImage(i)}
                  className={`w-16 h-16 md:w-20 md:h-20 rounded overflow-hidden flex-shrink-0 border-2 transition-colors ${
                    activeImage === i ? "border-primary" : "border-transparent hover:border-border"
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <p className="text-sm text-primary uppercase tracking-wider mb-1">{product.brand}</p>
          <h1 className="font-display text-3xl md:text-4xl font-bold uppercase mb-4">{product.name}</h1>

          <div className="flex items-center gap-3 mb-2">
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <span key={i} className={`text-sm ${i < Math.floor(product.rating) ? "text-primary" : "text-muted"}`}>★</span>
              ))}
            </div>
            <span className="text-sm text-muted-foreground">({product.review_count} avaliações)</span>
          </div>

          <div className="flex items-baseline gap-3 mb-6">
            <span className="font-display text-3xl font-bold">{formatPrice(product.price)}</span>
            {hasDiscount && (
              <span className="text-lg text-muted-foreground line-through">{formatPrice(product.original_price!)}</span>
            )}
          </div>

          <p className="text-muted-foreground leading-relaxed mb-8">{product.description}</p>

          {/* Dynamic variation selection */}
          {(product.size_options || []).length > 0 && (
            <div className="mb-6">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-display text-xs uppercase tracking-wider">{variationLabel}</h4>
                <div className="flex items-center gap-3">
                  <button onClick={() => setFittingRoomOpen(true)} className="flex items-center gap-1 text-xs text-primary hover:underline font-semibold">
                    <Sparkles className="w-3 h-3" /> Provar no meu corpo
                  </button>
                  {(product.category === "roupas" || product.category === "tenis" || product.category === "chinelos") && (
                    <button onClick={() => setSizeGuideOpen(true)} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary hover:underline">
                      <Ruler className="w-3 h-3" /> Guia de Medidas
                    </button>
                  )}
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {(product.size_options || []).map((size) => (
                  <button key={size} onClick={() => setSelectedSize(size)} className={`min-w-[3rem] h-10 px-3 rounded border text-sm font-semibold transition-colors ${selectedSize === size ? "bg-primary text-primary-foreground border-primary" : "border-border text-foreground hover:border-primary"}`}>
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity + Add to cart */}
          <div className="flex gap-4 mb-8">
            <div className="flex items-center border border-border rounded">
              <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="w-10 h-12 flex items-center justify-center text-foreground hover:bg-secondary"><Minus className="w-4 h-4" /></button>
              <span className="w-10 text-center text-sm font-semibold">{quantity}</span>
              <button onClick={() => setQuantity(quantity + 1)} className="w-10 h-12 flex items-center justify-center text-foreground hover:bg-secondary"><Plus className="w-4 h-4" /></button>
            </div>
            <button onClick={handleAddToCart} className="flex-1 bg-primary text-primary-foreground font-display uppercase tracking-wider py-3 rounded text-sm font-semibold hover:opacity-90 transition-opacity">
              Adicionar à Sacola
            </button>
            <button onClick={handleWishlistToggle} className={`w-12 h-12 border rounded flex items-center justify-center transition-colors ${inWishlist ? "border-primary text-primary" : "border-border text-foreground hover:text-primary hover:border-primary"}`}>
              <Heart className={`w-5 h-5 ${inWishlist ? "fill-primary" : ""}`} />
            </button>
          </div>

          {/* Shipping calc */}
          <div className="border border-border rounded p-4 mb-6">
            <div className="flex items-center gap-2 mb-3">
              <Truck className="w-4 h-4 text-primary" />
              <span className="text-sm font-semibold">Calcular Frete</span>
            </div>
            <div className="flex gap-2">
              <input value={cep} onChange={(e) => setCep(e.target.value.replace(/\D/g, "").slice(0, 8))} placeholder="Digite seu CEP" className="flex-1 bg-secondary text-foreground placeholder:text-muted-foreground px-4 py-2 rounded text-sm outline-none" />
              <button onClick={handleCalcShipping} className="bg-secondary text-foreground px-4 py-2 rounded text-sm font-semibold hover:bg-surface-hover transition-colors">Calcular</button>
            </div>
            {shippingResult && <p className="text-sm text-primary mt-2">{shippingResult}</p>}
          </div>

          {/* Stock FOMO */}
          {product.stock_quantity <= 5 && product.stock_quantity > 0 && (
            <div className="bg-destructive/10 border border-destructive/30 rounded p-3 mb-4">
              <p className="text-sm text-destructive font-semibold">⚡ Restam apenas {product.stock_quantity} unidades!</p>
            </div>
          )}
          {product.stock_quantity === 0 && (
            <div className="bg-muted rounded p-3 mb-4">
              <p className="text-sm text-muted-foreground font-semibold">Produto esgotado</p>
            </div>
          )}
        </motion.div>
      </div>

      {/* Virtual Fitting Room */}
      <VirtualFittingRoom
        open={fittingRoomOpen}
        onOpenChange={setFittingRoomOpen}
        sizeOptions={product.size_options || []}
        category={product.category}
        productName={product.name}
      />

      {/* Size Guide Modal */}
      {sizeGuideOpen && (
        <>
          <div className="fixed inset-0 bg-background/70 backdrop-blur-sm z-50" onClick={() => setSizeGuideOpen(false)} />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="bg-card border border-border rounded-lg p-6 max-w-lg w-full">
              <h3 className="font-display text-xl font-bold uppercase mb-4">Guia de Medidas</h3>
              {product.category === "roupas" ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead><tr className="border-b border-border"><th className="text-left py-2 text-muted-foreground">Tamanho</th><th className="text-left py-2 text-muted-foreground">Largura (cm)</th><th className="text-left py-2 text-muted-foreground">Comprimento (cm)</th></tr></thead>
                    <tbody>
                      <tr className="border-b border-border"><td className="py-2">P</td><td>52</td><td>70</td></tr>
                      <tr className="border-b border-border"><td className="py-2">M</td><td>55</td><td>72</td></tr>
                      <tr className="border-b border-border"><td className="py-2">G</td><td>58</td><td>74</td></tr>
                      <tr className="border-b border-border"><td className="py-2">GG</td><td>62</td><td>76</td></tr>
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead><tr className="border-b border-border"><th className="text-left py-2 text-muted-foreground">Numeração BR</th><th className="text-left py-2 text-muted-foreground">Comprimento (cm)</th><th className="text-left py-2 text-muted-foreground">US</th></tr></thead>
                    <tbody>
                      {[{n:"38",cm:"25",us:"6"},{n:"39",cm:"25.5",us:"7"},{n:"40",cm:"26",us:"8"},{n:"41",cm:"27",us:"9"},{n:"42",cm:"27.5",us:"10"},{n:"43",cm:"28.5",us:"11"},{n:"44",cm:"29",us:"12"}].map(r => (
                        <tr key={r.n} className="border-b border-border"><td className="py-2">{r.n}</td><td>{r.cm}</td><td>{r.us}</td></tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              <button onClick={() => setSizeGuideOpen(false)} className="mt-4 w-full bg-secondary text-foreground font-display uppercase tracking-wider py-2 rounded text-sm">Fechar</button>
            </div>
          </div>
        </>
      )}

      {/* Reviews */}
      <ReviewSection productId={product.id} />

      {/* Related */}
      {related && related.length > 0 && (
        <section className="mt-20">
          <h2 className="font-display text-2xl font-bold uppercase tracking-wider mb-8">Complete o Visual</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {related.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
