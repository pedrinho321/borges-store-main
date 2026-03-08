import { useState } from "react";
import { Link } from "react-router-dom";
import { useProducts, formatPrice } from "@/hooks/useProducts";
import { useCart } from "@/contexts/CartContext";
import { ShoppingBag, X, Plus } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

type PinData = {
  x: number; // percentage
  y: number; // percentage
  productIndex: number; // index in products array to link
};

const looks = [
  {
    title: "Urban Night",
    description: "O look perfeito para uma noite na cidade. Oversized com atitude.",
    pins: [
      { x: 40, y: 25, productIndex: 0 },
      { x: 55, y: 60, productIndex: 1 },
      { x: 35, y: 85, productIndex: 2 },
    ],
  },
  {
    title: "Street Essential",
    description: "Casual com personalidade. O básico elevado ao máximo.",
    pins: [
      { x: 50, y: 30, productIndex: 3 },
      { x: 45, y: 70, productIndex: 4 },
    ],
  },
  {
    title: "Premium Lifestyle",
    description: "Refinamento urbano. Acessórios que fazem a diferença.",
    pins: [
      { x: 30, y: 40, productIndex: 5 },
      { x: 60, y: 55, productIndex: 6 },
    ],
  },
];

export default function LookbookPage() {
  const { data: products } = useProducts();
  const { addItem } = useCart();
  const [activePin, setActivePin] = useState<{ lookIdx: number; pinIdx: number } | null>(null);

  const handleAddToCart = (product: any) => {
    const defaultSize = product.size_options?.[0] || "Único";
    addItem(product, defaultSize);
    toast.success("Adicionado à sacola!");
  };

  if (!products || products.length === 0) {
    return (
      <div className="container py-16 text-center">
        <h1 className="font-display text-3xl font-bold uppercase tracking-wider mb-4">Lookbook</h1>
        <p className="text-muted-foreground">Adicione produtos ao catálogo para criar looks.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="bg-secondary py-16 md:py-24 text-center">
        <p className="text-primary font-display text-sm uppercase tracking-[0.3em] mb-3">Shop the Look</p>
        <h1 className="font-display text-4xl md:text-6xl font-bold uppercase mb-4">Lookbook</h1>
        <p className="text-muted-foreground max-w-md mx-auto">
          Looks completos curados pela equipe BORGES. Clique nos pins para ver os produtos e adicionar direto ao carrinho.
        </p>
      </section>

      {/* Looks */}
      <div className="container py-12 space-y-24">
        {looks.map((look, lookIdx) => {
          // Get a product image for the look background  
          const lookProduct = products[lookIdx % products.length];
          const bgImage = lookProduct?.image_urls?.[0] || "/placeholder.svg";

          return (
            <section key={lookIdx} className={`grid grid-cols-1 lg:grid-cols-2 gap-8 items-center ${lookIdx % 2 === 1 ? "lg:flex-row-reverse" : ""}`}>
              {/* Image with pins */}
              <div className={`relative aspect-[3/4] md:aspect-square rounded-lg overflow-hidden bg-secondary ${lookIdx % 2 === 1 ? "lg:order-2" : ""}`}>
                <img src={bgImage} alt={look.title} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-background/40 to-transparent" />

                {/* Pins */}
                {look.pins.map((pin, pinIdx) => {
                  const product = products[pin.productIndex % products.length];
                  if (!product) return null;
                  const isActive = activePin?.lookIdx === lookIdx && activePin?.pinIdx === pinIdx;

                  return (
                    <div key={pinIdx} className="absolute" style={{ left: `${pin.x}%`, top: `${pin.y}%` }}>
                      <button
                        onClick={() => setActivePin(isActive ? null : { lookIdx, pinIdx })}
                        className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform animate-pulse"
                      >
                        <Plus className="w-4 h-4" />
                      </button>

                      <AnimatePresence>
                        {isActive && (
                          <motion.div
                            initial={{ opacity: 0, y: 10, scale: 0.9 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 10, scale: 0.9 }}
                            className="absolute left-10 top-0 bg-card border border-border rounded-lg p-3 shadow-xl w-56 z-10"
                          >
                            <button onClick={() => setActivePin(null)} className="absolute top-2 right-2 text-muted-foreground hover:text-foreground">
                              <X className="w-3 h-3" />
                            </button>
                            <div className="flex gap-3">
                              <img src={product.image_urls?.[0] || "/placeholder.svg"} alt={product.name} className="w-14 h-14 object-cover rounded" />
                              <div className="flex-1 min-w-0">
                                <p className="text-xs font-semibold truncate">{product.name}</p>
                                <p className="text-xs text-primary font-bold mt-0.5">{formatPrice(product.price)}</p>
                              </div>
                            </div>
                            <div className="flex gap-2 mt-2">
                              <Link to={`/produto/${product.id}`} className="flex-1 text-center text-[10px] border border-border py-1.5 rounded hover:bg-secondary transition-colors">
                                Ver
                              </Link>
                              <button onClick={() => handleAddToCart(product)} className="flex-1 flex items-center justify-center gap-1 text-[10px] bg-primary text-primary-foreground py-1.5 rounded hover:opacity-90">
                                <ShoppingBag className="w-3 h-3" /> Comprar
                              </button>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>

              {/* Info */}
              <div className={`${lookIdx % 2 === 1 ? "lg:order-1" : ""}`}>
                <p className="text-primary font-display text-xs uppercase tracking-[0.3em] mb-2">Look {String(lookIdx + 1).padStart(2, "0")}</p>
                <h2 className="font-display text-3xl md:text-4xl font-bold uppercase mb-4">{look.title}</h2>
                <p className="text-muted-foreground leading-relaxed mb-6">{look.description}</p>

                {/* Products in this look */}
                <div className="space-y-3">
                  {look.pins.map((pin, pinIdx) => {
                    const product = products[pin.productIndex % products.length];
                    if (!product) return null;
                    return (
                      <Link key={pinIdx} to={`/produto/${product.id}`} className="flex items-center gap-3 p-3 border border-border rounded hover:border-primary/50 transition-colors group">
                        <img src={product.image_urls?.[0] || "/placeholder.svg"} alt={product.name} className="w-12 h-12 object-cover rounded" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate group-hover:text-primary transition-colors">{product.name}</p>
                          <p className="text-xs text-muted-foreground">{product.brand}</p>
                        </div>
                        <span className="text-sm font-semibold text-primary">{formatPrice(product.price)}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
