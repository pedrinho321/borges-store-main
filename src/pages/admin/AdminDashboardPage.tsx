import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell, Legend,
} from "recharts";
import { DollarSign, ShoppingCart, TrendingUp, Users, Package, AlertTriangle } from "lucide-react";
import { format, subDays } from "date-fns";

// ─── Design tokens ───
const CHART_COLORS = [
  "hsl(var(--primary))",
  "hsl(var(--chart-2, 173 58% 39%))",
  "hsl(var(--chart-3, 197 37% 24%))",
  "hsl(var(--chart-4, 43 74% 66%))",
  "hsl(var(--chart-5, 27 87% 67%))",
  "hsl(var(--accent))",
];

const tooltipStyle = {
  background: "hsl(var(--card))",
  border: "1px solid hsl(var(--border))",
  borderRadius: 8,
  fontSize: 12,
};

const tickStyle = { fontSize: 10, fill: "hsl(var(--muted-foreground))" };

// ─── Mock data (fallback when DB is empty) ───
function generateMockRevenueByDay() {
  const data = [];
  for (let i = 29; i >= 0; i--) {
    data.push({
      day: format(subDays(new Date(), i), "dd/MM"),
      receita: Math.round((Math.random() * 3000 + 500) * 100) / 100,
      pedidos: Math.floor(Math.random() * 15 + 1),
    });
  }
  return data;
}

const MOCK_REVENUE = generateMockRevenueByDay();
const MOCK_TOP_PRODUCTS = [
  { name: "Camiseta Oversized", sold: 48 },
  { name: "Tênis Runner Pro", sold: 35 },
  { name: "Hoodie Essential", sold: 29 },
  { name: "Cargo Slim Black", sold: 22 },
  { name: "Relógio Seiko 5", sold: 18 },
  { name: "Chinelo Premium", sold: 15 },
];
const MOCK_STATUS = [
  { name: "Pedido Realizado", value: 24 },
  { name: "Em Separação", value: 12 },
  { name: "Enviado", value: 18 },
  { name: "Entregue", value: 42 },
  { name: "Cancelado", value: 4 },
];
const MOCK_KPI = { revenue: 47850.0, orders: 100, paid: 86, avgTicket: 478.5, newClients: 34, products: 42, lowStock: 3 };

// ─── Stat Card ───
function StatCard({ icon: Icon, label, value, sub, accent }: {
  icon: any; label: string; value: string; sub?: string; accent?: string;
}) {
  return (
    <div className="border border-border rounded-xl p-5 flex items-start gap-4 bg-card hover:shadow-md transition-shadow">
      <div className={`w-11 h-11 rounded-lg flex items-center justify-center shrink-0 ${accent ?? "bg-primary/10 text-primary"}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div className="min-w-0">
        <p className="text-[11px] text-muted-foreground uppercase tracking-widest font-display">{label}</p>
        <p className="text-2xl font-bold font-display mt-0.5 truncate">{value}</p>
        {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

// ─── Main Component ───
export default function AdminDashboardPage() {
  // Real data queries
  const { data: orders, isLoading: lo } = useQuery({
    queryKey: ["admin-dashboard-orders"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("orders")
        .select("id, total_amount, created_at, payment_status, detailed_status, user_id")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const { data: orderItems, isLoading: li } = useQuery({
    queryKey: ["admin-dashboard-order-items"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("order_items")
        .select("product_id, quantity, price_at_time, order_id");
      if (error) throw error;
      return data;
    },
  });

  const { data: products } = useQuery({
    queryKey: ["admin-dashboard-products"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("products")
        .select("id, name, category, stock_quantity");
      if (error) throw error;
      return data;
    },
  });

  const { data: profiles } = useQuery({
    queryKey: ["admin-dashboard-profiles"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, created_at")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const isLoading = lo || li;
  const hasRealData = (orders?.length ?? 0) > 0;

  // ─── Computed metrics (real or mock) ───
  const kpi = useMemo(() => {
    if (!hasRealData) return MOCK_KPI;
    const revenue = orders!.reduce((s, o) => s + Number(o.total_amount), 0);
    const total = orders!.length;
    const paid = orders!.filter((o) => o.payment_status === "approved").length;
    const avg = total > 0 ? revenue / total : 0;
    // New clients last 30 days
    const thirtyAgo = subDays(new Date(), 30).toISOString();
    const newClients = profiles?.filter((p) => p.created_at >= thirtyAgo).length ?? 0;
    const lowStock = products?.filter((p) => p.stock_quantity <= 5).length ?? 0;
    return { revenue, orders: total, paid, avgTicket: avg, newClients, products: products?.length ?? 0, lowStock };
  }, [orders, products, profiles, hasRealData]);

  const revenueByDay = useMemo(() => {
    if (!hasRealData) return MOCK_REVENUE;
    const days: Record<string, { receita: number; pedidos: number }> = {};
    for (let i = 29; i >= 0; i--) {
      days[format(subDays(new Date(), i), "dd/MM")] = { receita: 0, pedidos: 0 };
    }
    orders!.forEach((o) => {
      const d = format(new Date(o.created_at), "dd/MM");
      if (days[d]) { days[d].receita += Number(o.total_amount); days[d].pedidos += 1; }
    });
    return Object.entries(days).map(([day, v]) => ({ day, receita: Math.round(v.receita * 100) / 100, pedidos: v.pedidos }));
  }, [orders, hasRealData]);

  const topProducts = useMemo(() => {
    if (!hasRealData || !orderItems || !products) return MOCK_TOP_PRODUCTS;
    const qty: Record<string, number> = {};
    orderItems.forEach((i) => { qty[i.product_id] = (qty[i.product_id] || 0) + i.quantity; });
    return Object.entries(qty)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([id, sold]) => {
        const p = products.find((pr) => pr.id === id);
        return { name: p?.name?.substring(0, 22) ?? id.slice(0, 8), sold };
      });
  }, [orderItems, products, hasRealData]);

  const ordersByStatus = useMemo(() => {
    if (!hasRealData) return MOCK_STATUS;
    const counts: Record<string, number> = {};
    orders!.forEach((o) => { const s = o.detailed_status || "Indefinido"; counts[s] = (counts[s] || 0) + 1; });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [orders, hasRealData]);

  const lowStock = products?.filter((p) => p.stock_quantity <= 5).slice(0, 6) ?? [];

  const fmt = (n: number) => `R$ ${n.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`;

  if (isLoading) return (
    <div className="flex items-center justify-center py-20">
      <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-xl font-bold uppercase tracking-wider">Dashboard</h2>
        {!hasRealData && (
          <span className="text-[10px] bg-accent/20 text-accent-foreground px-3 py-1 rounded-full font-display uppercase tracking-wider">
            Dados de demonstração
          </span>
        )}
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={DollarSign} label="Receita Total" value={fmt(kpi.revenue)} sub={`${kpi.paid} pagos`} />
        <StatCard icon={ShoppingCart} label="Pedidos" value={String(kpi.orders)} sub={`Ticket médio: ${fmt(kpi.avgTicket)}`} />
        <StatCard icon={Users} label="Novos Clientes" value={String(kpi.newClients)} sub="Últimos 30 dias" accent="bg-emerald-500/10 text-emerald-500" />
        <StatCard icon={Package} label="Produtos" value={String(kpi.products)} sub={kpi.lowStock > 0 ? `${kpi.lowStock} estoque baixo` : "Estoque OK"} />
      </div>

      {/* Revenue + Orders Area Chart */}
      <div className="border border-border rounded-xl p-6 bg-card">
        <h3 className="font-display text-sm uppercase tracking-widest text-muted-foreground mb-5">Vendas — Últimos 30 dias</h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={revenueByDay}>
              <defs>
                <linearGradient id="gradReceita" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="day" tick={tickStyle} interval="preserveStartEnd" />
              <YAxis yAxisId="left" tick={tickStyle} />
              <YAxis yAxisId="right" orientation="right" tick={tickStyle} />
              <Tooltip contentStyle={tooltipStyle} formatter={(v: number, name: string) => [
                name === "receita" ? fmt(v) : `${v} pedidos`,
                name === "receita" ? "Receita" : "Pedidos",
              ]} />
              <Area yAxisId="left" type="monotone" dataKey="receita" stroke="hsl(var(--primary))" strokeWidth={2} fill="url(#gradReceita)" />
              <Area yAxisId="right" type="monotone" dataKey="pedidos" stroke="hsl(var(--chart-2, 173 58% 39%))" strokeWidth={1.5} fill="transparent" strokeDasharray="4 2" />
              <Legend formatter={(v) => v === "receita" ? "Receita (R$)" : "Pedidos"} wrapperStyle={{ fontSize: 11 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top products */}
        <div className="border border-border rounded-xl p-6 bg-card">
          <h3 className="font-display text-sm uppercase tracking-widest text-muted-foreground mb-5">Top Produtos Vendidos</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topProducts} layout="vertical" margin={{ left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis type="number" tick={tickStyle} />
                <YAxis dataKey="name" type="category" width={120} tick={tickStyle} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="sold" name="Vendidos" fill="hsl(var(--primary))" radius={[0, 6, 6, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Orders by status pie */}
        <div className="border border-border rounded-xl p-6 bg-card">
          <h3 className="font-display text-sm uppercase tracking-widest text-muted-foreground mb-5">Pedidos por Status</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={ordersByStatus}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="45%"
                  innerRadius={50}
                  outerRadius={85}
                  paddingAngle={3}
                  label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                  labelLine={false}
                >
                  {ordersByStatus.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Low stock alert */}
      {lowStock.length > 0 && (
        <div className="border border-destructive/30 bg-destructive/5 rounded-xl p-6">
          <h3 className="font-display text-sm uppercase tracking-widest text-destructive mb-4 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" /> Estoque Baixo (≤ 5 unidades)
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {lowStock.map((p) => (
              <div key={p.id} className="flex justify-between items-center bg-background rounded-lg px-4 py-3 text-sm border border-border">
                <span className="truncate mr-2">{p.name}</span>
                <span className="font-bold text-destructive shrink-0">{p.stock_quantity} un.</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
