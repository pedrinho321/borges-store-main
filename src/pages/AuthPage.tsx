import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Eye, EyeOff } from "lucide-react";

export default function AuthPage() {
  const [mode, setMode] = useState<"login" | "signup" | "forgot">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [cpf, setCpf] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const { signIn, signUp } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    if (mode === "forgot") {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      setLoading(false);
      if (error) return toast.error(error.message);
      toast.success("E-mail de recuperação enviado!");
      setMode("login");
      return;
    }

    if (mode === "signup") {
      const { error } = await signUp(email, password, fullName, cpf);
      setLoading(false);
      if (error) return toast.error(error.message);
      toast.success("Conta criada! Verifique seu e-mail para confirmar.");
      return;
    }

    const { error } = await signIn(email, password);
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success("Bem-vindo de volta!");
    navigate("/");
  };

  return (
    <div className="container max-w-md py-16">
      <Link to="/" className="text-sm text-muted-foreground hover:text-foreground mb-8 inline-block">← Voltar</Link>

      <h1 className="font-display text-3xl font-bold uppercase tracking-wider mb-8">
        {mode === "login" ? "Entrar" : mode === "signup" ? "Criar Conta" : "Recuperar Senha"}
      </h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        {mode === "signup" && (
          <>
            <input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Nome completo"
              required
              className="w-full bg-secondary text-foreground placeholder:text-muted-foreground px-4 py-3 rounded text-sm outline-none focus:ring-1 focus:ring-primary"
            />
            <input
              value={cpf}
              onChange={(e) => setCpf(e.target.value.replace(/\D/g, "").slice(0, 11))}
              placeholder="CPF (apenas números)"
              required
              className="w-full bg-secondary text-foreground placeholder:text-muted-foreground px-4 py-3 rounded text-sm outline-none focus:ring-1 focus:ring-primary"
            />
          </>
        )}

        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="E-mail"
          required
          className="w-full bg-secondary text-foreground placeholder:text-muted-foreground px-4 py-3 rounded text-sm outline-none focus:ring-1 focus:ring-primary"
        />

        {mode !== "forgot" && (
          <div className="relative">
            <input
              type={showPw ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Senha"
              required
              minLength={6}
              className="w-full bg-secondary text-foreground placeholder:text-muted-foreground px-4 py-3 rounded text-sm outline-none focus:ring-1 focus:ring-primary pr-12"
            />
            <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
              {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-primary text-primary-foreground font-display uppercase tracking-wider py-3 rounded text-sm font-semibold hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          {loading ? "Aguarde..." : mode === "login" ? "Entrar" : mode === "signup" ? "Criar Conta" : "Enviar Link"}
        </button>
      </form>

      <div className="mt-6 text-sm text-center space-y-2">
        {mode === "login" && (
          <>
            <button onClick={() => setMode("forgot")} className="text-primary hover:underline block mx-auto">
              Esqueceu a senha?
            </button>
            <p className="text-muted-foreground">
              Não tem conta?{" "}
              <button onClick={() => setMode("signup")} className="text-primary hover:underline">Criar conta</button>
            </p>
          </>
        )}
        {mode === "signup" && (
          <p className="text-muted-foreground">
            Já tem conta?{" "}
            <button onClick={() => setMode("login")} className="text-primary hover:underline">Entrar</button>
          </p>
        )}
        {mode === "forgot" && (
          <button onClick={() => setMode("login")} className="text-primary hover:underline">Voltar ao login</button>
        )}
      </div>
    </div>
  );
}
