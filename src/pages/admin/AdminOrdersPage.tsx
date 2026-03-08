import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { formatPrice } from "@/hooks/useProducts";
import { toast } from "sonner";
import { Save } from "lucide-react";

const detailedStatuses = [
  "Pedido Realizado",
  "Pagamento Aprovado",
  "Pedido Faturado",
  "Pedido Embalado",
  "Enviado",
  "Entregue",
];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [trackingInputs, setTrackingInputs] = useState<Record<string, string>>({});

  const fetchOrders = async () => {
    const { data, error } = await supabase
      .from("orders")
      .select("*, order_items(*, products(name)), profiles(full_name, email)")
      .order("created_at", { ascending: false });
    if (!error) {
      setOrders(data || []);
      const inputs: Record<string, string> = {};
      data?.forEach((o) => { inputs[o.id] = o.tracking_code || ""; });
      setTrackingInputs(inputs);
    }
    setLoading(false);
  };

  useEffect(() => { fetchOrders(); }, []);

  const updateDetailedStatus = async (orderId: string, status: string) => {
    // Also map to legacy delivery_status
    const legacyMap: Record<string, string> = {
      "Pedido Realizado": "Pendente",
      "Pagamento Aprovado": "Pendente",
      "Pedido Faturado": "Pendente",
      "Pedido Embalado": "Em Separação",
      "Enviado": "Enviado",
      "Entregue": "Entregue",
    };
    const { error } = await supabase
      .from("orders")
      .update({ detailed_status: status, delivery_status: legacyMap[status] || "Pendente" })
      .eq("id", orderId);
    if (error) return toast.error(error.message);
    toast.success("Status atualizado!");
    fetchOrders();
  };

  const saveTrackingCode = async (orderId: string) => {
    const code = trackingInputs[orderId]?.trim() || null;
    const { error } = await supabase.from("orders").update({ tracking_code: code }).eq("id", orderId);
    if (error) return toast.error(error.message);
    toast.success("Código de rastreio salvo!");
    fetchOrders();
  };

  const paymentTag = (s: string) => {
    if (s === "approved") return <span className="text-xs bg-green-900/50 text-green-400 px-2 py-1 rounded">Aprovado</span>;
    if (s === "rejected") return <span className="text-xs bg-red-900/50 text-red-400 px-2 py-1 rounded">Recusado</span>;
    return <span className="text-xs bg-yellow-900/50 text-yellow-400 px-2 py-1 rounded">Pendente</span>;
  };

  if (loading) return <p className="text-muted-foreground">Carregando...</p>;

  return (
    <div>
      <h2 className="font-display text-xl font-bold uppercase mb-6">Pedidos ({orders.length})</h2>

      {orders.length === 0 ? (
        <p className="text-muted-foreground text-sm">Nenhum pedido encontrado.</p>
      ) : (
        <div className="space-y-4">
          {orders.map((o) => (
            <div key={o.id} className="border border-border rounded p-4 space-y-3">
              {/* Header */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-mono text-xs text-muted-foreground">#{o.id.slice(0, 8)}</p>
                  <p className="text-sm">{o.profiles?.full_name || o.profiles?.email || "—"}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-sm">{formatPrice(o.total_amount)}</p>
                  <p className="text-xs text-muted-foreground">{new Date(o.created_at).toLocaleDateString("pt-BR")}</p>
                </div>
              </div>

              {/* Payment + Status */}
              <div className="flex flex-wrap items-center gap-3">
                {paymentTag(o.payment_status)}
                {o.mercado_pago_id && (
                  <span className="text-xs font-mono text-muted-foreground">MP: {o.mercado_pago_id}</span>
                )}
              </div>

              {/* Status Dropdown */}
              <div className="flex flex-wrap items-center gap-3">
                <label className="text-xs text-muted-foreground">Status detalhado:</label>
                <select
                  value={o.detailed_status || "Pedido Realizado"}
                  onChange={(e) => updateDetailedStatus(o.id, e.target.value)}
                  className="bg-secondary text-foreground text-xs px-3 py-1.5 rounded outline-none focus:ring-1 focus:ring-primary"
                >
                  {detailedStatuses.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              {/* Tracking Code */}
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Código de rastreio..."
                  value={trackingInputs[o.id] || ""}
                  onChange={(e) => setTrackingInputs(prev => ({ ...prev, [o.id]: e.target.value }))}
                  className="flex-1 bg-secondary text-foreground placeholder:text-muted-foreground text-xs px-3 py-1.5 rounded outline-none focus:ring-1 focus:ring-primary font-mono"
                />
                <button
                  onClick={() => saveTrackingCode(o.id)}
                  className="bg-primary text-primary-foreground px-3 py-1.5 rounded text-xs hover:opacity-90 flex items-center gap-1"
                >
                  <Save className="w-3 h-3" /> Salvar
                </button>
              </div>

              {/* Items */}
              {o.order_items && o.order_items.length > 0 && (
                <div className="text-xs text-muted-foreground space-y-1 border-t border-border pt-2">
                  {o.order_items.map((item: any) => (
                    <p key={item.id}>{item.quantity}x {item.products?.name || "Produto"} {item.selected_size ? `(${item.selected_size})` : ""}</p>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
