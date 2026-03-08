import { useSearchParams, Link } from "react-router-dom";
import { CheckCircle, Clock, XCircle } from "lucide-react";

export default function CheckoutRetornoPage() {
  const [params] = useSearchParams();
  const status = params.get("status") || "pending";

  const config = {
    approved: {
      icon: <CheckCircle className="w-16 h-16 text-green-400" />,
      title: "Pagamento Aprovado!",
      desc: "Seu pedido foi confirmado e está sendo preparado.",
      color: "text-green-400",
    },
    pending: {
      icon: <Clock className="w-16 h-16 text-yellow-400" />,
      title: "Pagamento Pendente",
      desc: "Estamos aguardando a confirmação do seu pagamento. Você receberá um e-mail quando for aprovado.",
      color: "text-yellow-400",
    },
    rejected: {
      icon: <XCircle className="w-16 h-16 text-red-400" />,
      title: "Pagamento Recusado",
      desc: "Houve um problema com seu pagamento. Tente novamente ou use outro método.",
      color: "text-red-400",
    },
  }[status] || {
    icon: <Clock className="w-16 h-16 text-yellow-400" />,
    title: "Status Desconhecido",
    desc: "Verifique seus pedidos em Minha Conta.",
    color: "text-yellow-400",
  };

  return (
    <div className="container max-w-md py-20 text-center">
      <div className="flex justify-center mb-6">{config.icon}</div>
      <h1 className={`font-display text-3xl font-bold uppercase tracking-wider mb-4 ${config.color}`}>
        {config.title}
      </h1>
      <p className="text-muted-foreground mb-8">{config.desc}</p>
      <div className="flex flex-col gap-3">
        <Link to="/conta" className="bg-primary text-primary-foreground font-display uppercase tracking-wider py-3 rounded text-sm font-semibold hover:opacity-90">
          Ver Meus Pedidos
        </Link>
        <Link to="/" className="text-sm text-muted-foreground hover:text-foreground">
          Voltar à Loja
        </Link>
      </div>
    </div>
  );
}
