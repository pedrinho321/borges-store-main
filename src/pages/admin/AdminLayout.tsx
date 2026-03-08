import { useEffect } from "react";
import { Outlet, Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Package, ShoppingCart, Image, Settings, ArrowLeft, BarChart3, Ticket } from "lucide-react";

const navItems = [
  { label: "Dashboard", href: "/admin/dashboard", icon: BarChart3 },
  { label: "Produtos", href: "/admin/produtos", icon: Package },
  { label: "Pedidos", href: "/admin/pedidos", icon: ShoppingCart },
  { label: "Cupons", href: "/admin/cupons", icon: Ticket },
  { label: "Banners", href: "/admin/banners", icon: Image },
  { label: "Configurações", href: "/admin/configuracoes", icon: Settings },
];

export default function AdminLayout() {
  const { isAdmin, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!loading && !isAdmin) navigate("/");
  }, [isAdmin, loading, navigate]);

  if (loading || !isAdmin) return null;

  return (
    <div className="container py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-display text-3xl font-bold uppercase tracking-wider">Painel Admin</h1>
        <Link to="/" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="w-4 h-4" /> Voltar à Loja
        </Link>
      </div>

      <div className="flex gap-4 border-b border-border mb-8 overflow-x-auto">
        {navItems.map((item) => {
          const active = location.pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              to={item.href}
              className={`flex items-center gap-2 pb-3 text-sm font-display uppercase tracking-wider border-b-2 whitespace-nowrap transition-colors ${
                active ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <item.icon className="w-4 h-4" /> {item.label}
            </Link>
          );
        })}
      </div>

      <Outlet />
    </div>
  );
}
