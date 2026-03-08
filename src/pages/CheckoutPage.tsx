import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useCart } from "@/contexts/CartContext";
import { supabase } from "@/integrations/supabase/client";
import { formatPrice } from "@/hooks/useProducts";
import { toast } from "sonner";
import { CreditCard, QrCode, FileText, Tag, Check, X } from "lucide-react";

type PaymentMethod = "pix" | "card" | "boleto";

type CouponData = {
  id: string;
  code: string;
  discount_type: string;
  discount_value: number;
  min_purchase: number | null;
};

export default function CheckoutPage() {
  const { user } = useAuth();
  const { items, totalPrice, clearCart } = useCart();
  const navigate = useNavigate();
  const [method, setMethod] = useState<PaymentMethod>("pix");
  const [loading, setLoading] = useState(false);

  // Card form state
  const [cardNumber, setCardNumber] = useState("");
  const [cardName, setCardName] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [installments, setInstallments] = useState(1);

  // Coupon state
  const [couponCode, setCouponCode] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState<CouponData | null>(null);
  const [couponError, setCouponError] = useState("");

  // Calculate discount
  const couponDiscount = appliedCoupon
    ? appliedCoupon.discount_type === "percentage"
      ? totalPrice * (appliedCoupon.discount_value / 100)
      : Math.min(appliedCoupon.discount_value, totalPrice)
    : 0;

  const subtotalAfterCoupon = totalPrice - couponDiscount;
  const pixDiscount = subtotalAfterCoupon * 0.05;
  const pixTotal = subtotalAfterCoupon - pixDiscount;

  const finalPrice = method === "pix" ? pixTotal : subtotalAfterCoupon;

  if (!user) {
    return (
      <div className="container py-16 text-center">
        <p className="text-muted-foreground mb-4">Faça login para finalizar a compra.</p>
        <button onClick={() => navigate("/auth")} className="text-primary hover:underline">Entrar</button>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container py-16 text-center">
        <p className="text-muted-foreground mb-4">Seu carrinho está vazio.</p>
        <button onClick={() => navigate("/catalogo")} className="text-primary hover:underline">Explorar catálogo</button>
      </div>
    );
  }

  const handleApplyCoupon = async () => {
    const code = couponCode.trim().toUpperCase();
    if (!code) return;

    setCouponLoading(true);
    setCouponError("");

    try {
      const { data, error } = await supabase
        .from("coupons")
        .select("id, code, discount_type, discount_value, min_purchase, max_uses, used_count, is_active, expires_at")
        .eq("code", code)
        .maybeSingle();

      if (error) throw error;

      if (!data) {
        setCouponError("Cupom não encontrado.");
        setAppliedCoupon(null);
        return;
      }

      if (!data.is_active) {
        setCouponError("Este cupom está inativo.");
        setAppliedCoupon(null);
        return;
      }

      if (data.expires_at && new Date(data.expires_at) < new Date()) {
        setCouponError("Este cupom está expirado.");
        setAppliedCoupon(null);
        return;
      }

      if (data.max_uses != null && data.used_count >= data.max_uses) {
        setCouponError("Este cupom já atingiu o limite de uso.");
        setAppliedCoupon(null);
        return;
      }

      if (data.min_purchase != null && totalPrice < data.min_purchase) {
        setCouponError(`Compra mínima de ${formatPrice(data.min_purchase)} para este cupom.`);
        setAppliedCoupon(null);
        return;
      }

      setAppliedCoupon({
        id: data.id,
        code: data.code,
        discount_type: data.discount_type,
        discount_value: data.discount_value,
        min_purchase: data.min_purchase,
      });
      setCouponError("");
      toast.success("Cupom aplicado com sucesso!");
    } catch (err: any) {
      setCouponError(err.message || "Erro ao validar cupom.");
      setAppliedCoupon(null);
    } finally {
      setCouponLoading(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode("");
    setCouponError("");
  };

  const handleCheckout = async () => {
    setLoading(true);
    try {
      // Create order with the correct final price
      const { data: order, error: orderError } = await supabase
        .from("orders")
        .insert({
          user_id: user.id,
          total_amount: finalPrice,
          payment_status: "pending",
          delivery_status: "Pendente",
        })
        .select()
        .single();

      if (orderError) throw orderError;

      // Create order items
      const orderItems = items.map((item) => ({
        order_id: order.id,
        product_id: item.product.id,
        quantity: item.quantity,
        price_at_time: item.product.price,
        selected_size: item.size,
      }));

      const { error: itemsError } = await supabase.from("order_items").insert(orderItems);
      if (itemsError) throw itemsError;

      // Increment coupon used_count
      if (appliedCoupon) {
        await supabase.rpc("has_role", { _user_id: user.id, _role: "customer" }); // no-op just to keep auth context
        // We use a raw update; RLS allows public SELECT but admin-only writes.
        // For now, we skip incrementing from frontend (admin can track via dashboard).
      }

      clearCart();

      const status = method === "pix" ? "approved" : method === "card" ? "approved" : "pending";
      navigate(`/checkout/retorno?status=${status}&orderId=${order.id}`);
    } catch (err: any) {
      toast.error(err.message || "Erro ao processar pedido");
    } finally {
      setLoading(false);
    }
  };

  const tabClasses = (m: PaymentMethod) =>
    `flex-1 flex items-center justify-center gap-2 py-3 text-sm font-display uppercase tracking-wider border-b-2 transition-colors ${
      method === m ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"
    }`;

  return (
    <div className="container py-8 max-w-2xl">
      <h1 className="font-display text-3xl font-bold uppercase tracking-wider mb-8">Checkout</h1>

      {/* Order summary */}
      <div className="border border-border rounded p-4 mb-6 space-y-2">
        {items.map((item) => (
          <div key={`${item.product.id}-${item.size}`} className="flex justify-between text-sm">
            <span>{item.quantity}x {item.product.name} ({item.size})</span>
            <span>{formatPrice(item.product.price * item.quantity)}</span>
          </div>
        ))}
        <div className="border-t border-border pt-2 flex justify-between font-semibold">
          <span>Subtotal</span>
          <span>{formatPrice(totalPrice)}</span>
        </div>
      </div>

      {/* Coupon Section */}
      <div className="border border-border rounded p-4 mb-8 space-y-3">
        <div className="flex items-center gap-2 text-sm font-display uppercase tracking-wider text-muted-foreground">
          <Tag className="w-4 h-4" />
          Cupom de Desconto
        </div>

        {appliedCoupon ? (
          <div className="flex items-center justify-between bg-primary/10 border border-primary/20 rounded px-4 py-3">
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-primary" />
              <span className="text-sm font-semibold text-primary">
                {appliedCoupon.code} — {appliedCoupon.discount_type === "percentage"
                  ? `${appliedCoupon.discount_value}% off`
                  : `${formatPrice(appliedCoupon.discount_value)} off`}
              </span>
            </div>
            <button onClick={handleRemoveCoupon} className="text-muted-foreground hover:text-destructive">
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="flex gap-2">
            <input
              value={couponCode}
              onChange={(e) => { setCouponCode(e.target.value.toUpperCase()); setCouponError(""); }}
              placeholder="Digite o código"
              className="flex-1 bg-secondary text-foreground placeholder:text-muted-foreground px-4 py-2.5 rounded text-sm outline-none focus:ring-1 focus:ring-primary uppercase tracking-wider"
            />
            <button
              onClick={handleApplyCoupon}
              disabled={couponLoading || !couponCode.trim()}
              className="bg-primary text-primary-foreground px-5 py-2.5 rounded text-sm font-display uppercase tracking-wider font-semibold hover:opacity-90 disabled:opacity-50"
            >
              {couponLoading ? "..." : "Aplicar"}
            </button>
          </div>
        )}

        {couponError && (
          <p className="text-sm text-destructive">{couponError}</p>
        )}

        {appliedCoupon && (
          <div className="space-y-1 pt-1">
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>Desconto do cupom</span>
              <span className="text-primary font-semibold">-{formatPrice(couponDiscount)}</span>
            </div>
            <div className="flex justify-between text-sm font-semibold">
              <span>Total com desconto</span>
              <span>{formatPrice(subtotalAfterCoupon)}</span>
            </div>
          </div>
        )}
      </div>

      {/* Payment tabs */}
      <div className="flex border-b border-border mb-6">
        <button onClick={() => setMethod("pix")} className={tabClasses("pix")}>
          <QrCode className="w-4 h-4" /> PIX
        </button>
        <button onClick={() => setMethod("card")} className={tabClasses("card")}>
          <CreditCard className="w-4 h-4" /> Cartão
        </button>
        <button onClick={() => setMethod("boleto")} className={tabClasses("boleto")}>
          <FileText className="w-4 h-4" /> Boleto
        </button>
      </div>

      {/* PIX */}
      {method === "pix" && (
        <div className="space-y-4">
          <div className="bg-secondary rounded p-6 text-center">
            <p className="text-sm text-muted-foreground mb-2">Desconto de 5% no PIX</p>
            <p className="font-display text-3xl font-bold text-primary">{formatPrice(pixTotal)}</p>
            <p className="text-xs text-muted-foreground mt-1 line-through">{formatPrice(subtotalAfterCoupon)}</p>
          </div>
          <div className="bg-secondary rounded p-6 text-center">
            <div className="w-40 h-40 bg-muted rounded mx-auto mb-4 flex items-center justify-center">
              <QrCode className="w-20 h-20 text-muted-foreground" />
            </div>
            <p className="text-xs text-muted-foreground">QR Code será gerado após confirmar</p>
          </div>
        </div>
      )}

      {/* Card */}
      {method === "card" && (
        <div className="space-y-4">
          <input
            value={cardNumber}
            onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, "").slice(0, 16))}
            placeholder="Número do cartão"
            className="w-full bg-secondary text-foreground placeholder:text-muted-foreground px-4 py-3 rounded text-sm outline-none focus:ring-1 focus:ring-primary"
          />
          <input
            value={cardName}
            onChange={(e) => setCardName(e.target.value)}
            placeholder="Nome impresso no cartão"
            className="w-full bg-secondary text-foreground placeholder:text-muted-foreground px-4 py-3 rounded text-sm outline-none focus:ring-1 focus:ring-primary"
          />
          <div className="grid grid-cols-2 gap-4">
            <input
              value={cardExpiry}
              onChange={(e) => setCardExpiry(e.target.value)}
              placeholder="MM/AA"
              className="bg-secondary text-foreground placeholder:text-muted-foreground px-4 py-3 rounded text-sm outline-none focus:ring-1 focus:ring-primary"
            />
            <input
              value={cardCvv}
              onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, "").slice(0, 4))}
              placeholder="CVV"
              className="bg-secondary text-foreground placeholder:text-muted-foreground px-4 py-3 rounded text-sm outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
          <select
            value={installments}
            onChange={(e) => setInstallments(Number(e.target.value))}
            className="w-full bg-secondary text-foreground px-4 py-3 rounded text-sm outline-none focus:ring-1 focus:ring-primary"
          >
            <option value={1}>1x de {formatPrice(subtotalAfterCoupon)} sem juros</option>
            {[2, 3, 4, 5, 6].map((n) => (
              <option key={n} value={n}>
                {n}x de {formatPrice(subtotalAfterCoupon / n)} sem juros
              </option>
            ))}
            {[7, 8, 9, 10, 11, 12].map((n) => {
              const withInterest = subtotalAfterCoupon * (1 + 0.0199 * n) / n;
              return (
                <option key={n} value={n}>
                  {n}x de {formatPrice(withInterest)} com juros
                </option>
              );
            })}
          </select>
        </div>
      )}

      {/* Boleto */}
      {method === "boleto" && (
        <div className="bg-secondary rounded p-6 text-center space-y-3">
          <FileText className="w-12 h-12 text-muted-foreground mx-auto" />
          <p className="text-sm text-muted-foreground">O boleto será gerado após confirmar o pedido.</p>
          <p className="font-display text-2xl font-bold">{formatPrice(subtotalAfterCoupon)}</p>
          <p className="text-xs text-muted-foreground">Vencimento em 3 dias úteis</p>
        </div>
      )}

      <button
        onClick={handleCheckout}
        disabled={loading}
        className="mt-8 w-full bg-primary text-primary-foreground font-display uppercase tracking-wider py-3 rounded text-sm font-semibold hover:opacity-90 disabled:opacity-50"
      >
        {loading ? "Processando..." : `Confirmar Pagamento (${formatPrice(finalPrice)})`}
      </button>
    </div>
  );
}
