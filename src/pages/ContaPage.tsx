import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { formatPrice } from "@/hooks/useProducts";
import { LogOut, Package, User, Shield, Crown, Star, Truck, ExternalLink } from "lucide-react";

const detailedSteps = [
  "Pedido Realizado",
  "Pagamento Aprovado",
  "Pedido Faturado",
  "Pedido Embalado",
  "Enviado",
  "Entregue",
];

function DetailedTimeline({ status }: { status: string }) {
  const currentIdx = detailedSteps.indexOf(status);
  const safeIdx = currentIdx === -1 ? 0 : currentIdx;

  return (
    <div className="mt-3">
      <div className="flex items-center">
        {detailedSteps.map((step, i) => {
          const done = i <= safeIdx;
          const isLast = i === detailedSteps.length - 1;
          return (
            <div key={step} className={`flex items-center ${isLast ? "" : "flex-1"}`}>
              <div className={`w-3 h-3 rounded-full flex-shrink-0 border-2 ${done ? "bg-primary border-primary" : "bg-background border-muted"}`} />
              {!isLast && (
                <div className={`h-0.5 flex-1 ${i < safeIdx ? "bg-primary" : "bg-muted"}`} />
              )}
            </div>
          );
        })}
      </div>
      <div className="flex justify-between mt-1.5">
        {detailedSteps.map((step) => (
          <span key={step} className="text-[9px] text-muted-foreground leading-tight text-center" style={{ width: `${100 / detailedSteps.length}%` }}>
            {step}
          </span>
        ))}
      </div>
    </div>
  );
}

function TrackingLink({ code }: { code: string | null }) {
  if (!code) return null;
  const url = `https://www.linkcorreios.com.br/?id=${code}`;
  return (
    <div className="flex items-center gap-2 mt-2 bg-secondary rounded px-3 py-2">
      <Truck className="w-4 h-4 text-primary flex-shrink-0" />
      <span className="text-xs text-muted-foreground">Rastreio:</span>
      <a href={url} target="_blank" rel="noopener noreferrer" className="text-xs text-primary font-mono hover:underline flex items-center gap-1">
        {code} <ExternalLink className="w-3 h-3" />
      </a>
    </div>
  );
}

function getLoyaltyLevel(totalSpent: number) {
  if (totalSpent >= 5000) return { level: "Diamante", color: "text-blue-400", icon: "💎", nextLevel: null, progress: 100 };
  if (totalSpent >= 2000) return { level: "Ouro", color: "text-primary", icon: "🥇", nextLevel: "Diamante", progress: ((totalSpent - 2000) / 3000) * 100 };
  if (totalSpent >= 500) return { level: "Prata", color: "text-secondary-foreground", icon: "🥈", nextLevel: "Ouro", progress: ((totalSpent - 500) / 1500) * 100 };
  return { level: "Bronze", color: "text-amber-600", icon: "🥉", nextLevel: "Prata", progress: (totalSpent / 500) * 100 };
}

export default function ContaPage() {
  const { user, profile, isAdmin, loading, signOut } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<any[]>([]);
  const [editMode, setEditMode] = useState(false);
  const [fullName, setFullName] = useState("");
  const [cpf, setCpf] = useState("");
  const [tab, setTab] = useState<"dados" | "pedidos" | "clube">("dados");

  useEffect(() => {
    if (!loading && !user) navigate("/auth");
  }, [user, loading, navigate]);

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || "");
      setCpf(profile.cpf || "");
    }
  }, [profile]);

  useEffect(() => {
    if (user) {
      supabase
        .from("orders")
        .select("*, order_items(*, products(name))")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .then(({ data }) => setOrders(data || []));
    }
  }, [user]);

  const handleSaveProfile = async () => {
    if (!user) return;
    const { error } = await supabase.from("profiles").update({ full_name: fullName, cpf }).eq("id", user.id);
    if (error) return toast.error("Erro ao salvar");
    toast.success("Dados atualizados!");
    setEditMode(false);
  };

  const totalSpent = orders
    .filter(o => o.payment_status === "approved")
    .reduce((sum, o) => sum + Number(o.total_amount), 0);
  const cashbackPoints = Math.floor(totalSpent * 0.03);
  const loyalty = getLoyaltyLevel(totalSpent);

  const statusColor = (s: string) => {
    if (s === "approved") return "bg-green-900/50 text-green-400";
    if (s === "rejected") return "bg-red-900/50 text-red-400";
    return "bg-yellow-900/50 text-yellow-400";
  };

  if (loading || !user) return null;

  return (
    <div className="container py-8 max-w-3xl">
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-display text-3xl font-bold uppercase tracking-wider">Minha Conta</h1>
        <div className="flex gap-3">
          {isAdmin && (
            <Link to="/admin/produtos" className="flex items-center gap-2 text-sm text-primary border border-primary px-4 py-2 rounded hover:bg-primary hover:text-primary-foreground transition-colors">
              <Shield className="w-4 h-4" /> Admin
            </Link>
          )}
          <button onClick={() => { signOut(); navigate("/"); }} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
            <LogOut className="w-4 h-4" /> Sair
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-6 border-b border-border mb-8 overflow-x-auto">
        <button onClick={() => setTab("dados")} className={`pb-3 text-sm font-display uppercase tracking-wider flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap ${tab === "dados" ? "border-primary text-primary" : "border-transparent text-muted-foreground"}`}>
          <User className="w-4 h-4" /> Dados Pessoais
        </button>
        <button onClick={() => setTab("pedidos")} className={`pb-3 text-sm font-display uppercase tracking-wider flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap ${tab === "pedidos" ? "border-primary text-primary" : "border-transparent text-muted-foreground"}`}>
          <Package className="w-4 h-4" /> Meus Pedidos
        </button>
        <button onClick={() => setTab("clube")} className={`pb-3 text-sm font-display uppercase tracking-wider flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap ${tab === "clube" ? "border-primary text-primary" : "border-transparent text-muted-foreground"}`}>
          <Crown className="w-4 h-4" /> Borges Club
        </button>
      </div>

      {tab === "dados" && (
        <div className="space-y-4">
          <div>
            <label className="text-xs text-muted-foreground uppercase tracking-wider">E-mail</label>
            <p className="text-sm mt-1">{user.email}</p>
          </div>
          <div>
            <label className="text-xs text-muted-foreground uppercase tracking-wider">Nome</label>
            {editMode ? (
              <input value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full bg-secondary text-foreground px-4 py-2 rounded text-sm outline-none focus:ring-1 focus:ring-primary mt-1" />
            ) : (
              <p className="text-sm mt-1">{fullName || "—"}</p>
            )}
          </div>
          <div>
            <label className="text-xs text-muted-foreground uppercase tracking-wider">CPF</label>
            {editMode ? (
              <input value={cpf} onChange={(e) => setCpf(e.target.value.replace(/\D/g, "").slice(0, 11))} className="w-full bg-secondary text-foreground px-4 py-2 rounded text-sm outline-none focus:ring-1 focus:ring-primary mt-1" />
            ) : (
              <p className="text-sm mt-1">{cpf || "—"}</p>
            )}
          </div>
          {editMode ? (
            <div className="flex gap-3">
              <button onClick={handleSaveProfile} className="bg-primary text-primary-foreground font-display uppercase tracking-wider px-6 py-2 rounded text-sm font-semibold hover:opacity-90">Salvar</button>
              <button onClick={() => setEditMode(false)} className="text-sm text-muted-foreground hover:text-foreground">Cancelar</button>
            </div>
          ) : (
            <button onClick={() => setEditMode(true)} className="text-sm text-primary hover:underline">Editar dados</button>
          )}
        </div>
      )}

      {tab === "pedidos" && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <p className="text-muted-foreground text-sm py-8 text-center">Nenhum pedido realizado ainda.</p>
          ) : (
            orders.map((order) => (
              <div key={order.id} className="border border-border rounded p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs text-muted-foreground">
                    {new Date(order.created_at).toLocaleDateString("pt-BR")} • #{order.id.slice(0, 8)}
                  </p>
                  <span className={`text-xs px-2 py-1 rounded ${statusColor(order.payment_status)}`}>
                    {order.payment_status === "approved" ? "Aprovado" : order.payment_status === "rejected" ? "Recusado" : "Pendente"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-sm">{formatPrice(order.total_amount)}</span>
                  <span className="text-xs text-primary font-medium">{order.detailed_status || order.delivery_status}</span>
                </div>

                {/* Detailed Timeline */}
                <DetailedTimeline status={order.detailed_status || order.delivery_status || "Pedido Realizado"} />

                {/* Tracking Code */}
                <TrackingLink code={order.tracking_code} />

                {order.order_items && (
                  <div className="text-xs text-muted-foreground space-y-1 border-t border-border pt-2">
                    {order.order_items.map((item: any) => (
                      <p key={item.id}>{item.quantity}x {item.products?.name || "Produto"} {item.selected_size ? `(${item.selected_size})` : ""}</p>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {tab === "clube" && (
        <div className="space-y-6">
          {/* Level card */}
          <div className="bg-secondary rounded-lg p-6 text-center">
            <span className="text-4xl mb-2 block">{loyalty.icon}</span>
            <h3 className={`font-display text-2xl font-bold uppercase ${loyalty.color}`}>Nível {loyalty.level}</h3>
            <p className="text-muted-foreground text-sm mt-1">Borges Club</p>
          </div>

          {/* Progress */}
          {loyalty.nextLevel && (
            <div>
              <div className="flex justify-between text-xs text-muted-foreground mb-2">
                <span>{loyalty.level}</span>
                <span>{loyalty.nextLevel}</span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${Math.min(loyalty.progress, 100)}%` }} />
              </div>
            </div>
          )}

          {/* Stats */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-secondary rounded p-4 text-center">
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Total Gasto</p>
              <p className="font-display text-xl font-bold text-primary">{formatPrice(totalSpent)}</p>
            </div>
            <div className="bg-secondary rounded p-4 text-center">
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Cashback</p>
              <p className="font-display text-xl font-bold text-primary">{cashbackPoints} pts</p>
              <p className="text-[10px] text-muted-foreground">3% em cashback</p>
            </div>
          </div>

          {/* Benefits */}
          <div className="border border-border rounded p-4">
            <h4 className="font-display text-sm uppercase tracking-wider mb-3">Benefícios do seu nível</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-2"><Star className="w-3 h-3 text-primary" /> Cashback de 3% em todas as compras</li>
              {totalSpent >= 500 && <li className="flex items-center gap-2"><Star className="w-3 h-3 text-primary" /> Frete grátis acima de R$ 199</li>}
              {totalSpent >= 2000 && <li className="flex items-center gap-2"><Star className="w-3 h-3 text-primary" /> Acesso antecipado a lançamentos</li>}
              {totalSpent >= 5000 && <li className="flex items-center gap-2"><Star className="w-3 h-3 text-primary" /> Descontos exclusivos de 15%</li>}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
