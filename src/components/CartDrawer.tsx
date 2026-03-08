import { X, Minus, Plus, Trash2 } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { formatPrice } from "@/hooks/useProducts";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";

export default function CartDrawer() {
  const { items, isOpen, setIsOpen, removeItem, updateQuantity, totalPrice } = useCart();

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-background/70 backdrop-blur-sm z-50"
            onClick={() => setIsOpen(false)}
          />
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", duration: 0.3 }}
            className="fixed top-0 right-0 h-full w-full max-w-md bg-card z-50 flex flex-col"
          >
            <div className="flex items-center justify-between p-6 border-b border-border">
              <h2 className="font-display text-xl font-bold uppercase tracking-wider">Sacola</h2>
              <button onClick={() => setIsOpen(false)}><X className="w-6 h-6 text-foreground" /></button>
            </div>

            {items.length === 0 ? (
              <div className="flex-1 flex items-center justify-center">
                <p className="text-muted-foreground">Sua sacola está vazia.</p>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                  {items.map((item) => {
                    const imgUrl = item.product.image_urls?.[0] || "/placeholder.svg";
                    return (
                      <div key={`${item.product.id}-${item.size}`} className="flex gap-4">
                        <img src={imgUrl} alt={item.product.name} className="w-20 h-20 object-cover rounded bg-secondary" />
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-semibold truncate">{item.product.name}</h4>
                          <p className="text-xs text-muted-foreground">{item.product.brand} • Tam: {item.size}</p>
                          <p className="text-sm font-semibold text-primary mt-1">{formatPrice(item.product.price)}</p>
                          <div className="flex items-center gap-3 mt-2">
                            <button onClick={() => updateQuantity(item.product.id, item.size, item.quantity - 1)} className="w-7 h-7 rounded border border-border flex items-center justify-center text-foreground hover:bg-secondary">
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="text-sm w-4 text-center">{item.quantity}</span>
                            <button onClick={() => updateQuantity(item.product.id, item.size, item.quantity + 1)} className="w-7 h-7 rounded border border-border flex items-center justify-center text-foreground hover:bg-secondary">
                              <Plus className="w-3 h-3" />
                            </button>
                            <button onClick={() => removeItem(item.product.id, item.size)} className="ml-auto text-muted-foreground hover:text-destructive">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="p-6 border-t border-border space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Subtotal</span>
                    <span className="font-display text-xl font-bold">{formatPrice(totalPrice)}</span>
                  </div>
                  <Link
                    to="/checkout"
                    onClick={() => setIsOpen(false)}
                    className="block w-full bg-primary text-primary-foreground font-display uppercase tracking-wider py-3 rounded text-sm font-semibold text-center hover:opacity-90 transition-opacity"
                  >
                    Finalizar Compra
                  </Link>
                  <button onClick={() => setIsOpen(false)} className="block w-full text-center text-sm text-muted-foreground hover:text-foreground transition-colors">
                    Continuar Comprando
                  </button>
                </div>
              </>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
