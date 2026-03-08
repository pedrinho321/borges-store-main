import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import { formatPrice, type Product } from "@/hooks/useProducts";
import { useAuth } from "@/contexts/AuthContext";
import { useWishlist } from "@/hooks/useWishlist";
import { motion } from "framer-motion";
import { toast } from "sonner";

type Props = {
  product: Product;
  index?: number;
};

export default function ProductCard({ product, index = 0 }: Props) {
  const { user } = useAuth();
  const { isInWishlist, addToWishlist, removeFromWishlist } = useWishlist();
  
  const hasDiscount = product.original_price && product.original_price > product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.original_price! - product.price) / product.original_price!) * 100)
    : 0;

  const imageUrl = product.image_urls?.[0] || "/placeholder.svg";
  const inWishlist = user ? isInWishlist(product.id) : false;

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast.error("Faça login para favoritar");
      return;
    }
    if (inWishlist) {
      removeFromWishlist(product.id);
      toast.success("Removido dos favoritos");
    } else {
      addToWishlist(product.id);
      toast.success("Adicionado aos favoritos");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
    >
      <Link to={`/produto/${product.id}`} className="group block">
        <div className="relative aspect-square overflow-hidden rounded bg-secondary mb-3">
          <img
            src={imageUrl}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1">
            {product.is_new_arrival && (
              <span className="bg-primary text-primary-foreground text-[10px] font-display uppercase tracking-wider px-2 py-1 rounded">
                Novo
              </span>
            )}
            {hasDiscount && (
              <span className="bg-destructive text-destructive-foreground text-[10px] font-display uppercase tracking-wider px-2 py-1 rounded">
                -{discountPercent}%
              </span>
            )}
          </div>
          {/* Wishlist */}
          <button
            onClick={handleWishlist}
            className={`absolute top-3 right-3 w-8 h-8 rounded-full bg-background/50 backdrop-blur-sm flex items-center justify-center transition-all ${
              inWishlist ? "text-primary opacity-100" : "text-foreground opacity-0 group-hover:opacity-100 hover:text-primary"
            }`}
            aria-label="Favoritar"
          >
            <Heart className={`w-4 h-4 ${inWishlist ? "fill-primary" : ""}`} />
          </button>
          {/* Quick add overlay */}
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-background/80 to-transparent p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
            <span className="font-display text-xs uppercase tracking-wider text-foreground">
              Ver Detalhes →
            </span>
          </div>
        </div>
        <div>
          <p className="text-xs text-muted-foreground uppercase tracking-wider">{product.brand}</p>
          <h3 className="text-sm font-medium mt-0.5 text-foreground group-hover:text-primary transition-colors line-clamp-1">
            {product.name}
          </h3>
          <div className="flex items-center gap-2 mt-1">
            <span className="font-semibold text-sm">{formatPrice(product.price)}</span>
            {hasDiscount && (
              <span className="text-xs text-muted-foreground line-through">
                {formatPrice(product.original_price!)}
              </span>
            )}
          </div>
          {product.rating > 0 && (
            <div className="flex items-center gap-1 mt-1">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <span
                    key={i}
                    className={`text-xs ${i < Math.floor(product.rating) ? "text-primary" : "text-muted"}`}
                  >
                    ★
                  </span>
                ))}
              </div>
              <span className="text-[10px] text-muted-foreground">({product.review_count})</span>
            </div>
          )}
        </div>
      </Link>
    </motion.div>
  );
}
