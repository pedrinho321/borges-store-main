import { useState } from "react";
import { X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useEffect } from "react";

export default function NewsletterPopup() {
  const [show, setShow] = useState(false);
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const dismissed = sessionStorage.getItem("newsletter_dismissed");
    if (!dismissed) {
      const timer = setTimeout(() => setShow(true), 3000);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleClose = () => {
    setShow(false);
    sessionStorage.setItem("newsletter_dismissed", "true");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    
    const { error } = await supabase.from("newsletter_subscribers").insert({ email: email.trim() });
    if (error && error.code === "23505") {
      toast.info("Este e-mail já está cadastrado!");
    } else if (error) {
      toast.error("Erro ao cadastrar. Tente novamente.");
    } else {
      setSubmitted(true);
      setTimeout(handleClose, 2000);
    }
  };

  return (
    <AnimatePresence>
      {show && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-background/70 backdrop-blur-sm z-[60]" onClick={handleClose} />
          <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 20 }} className="fixed inset-0 z-[61] flex items-center justify-center p-4">
            <div className="bg-card border border-border rounded-lg p-8 max-w-md w-full relative">
              <button onClick={handleClose} className="absolute top-4 right-4 text-muted-foreground hover:text-foreground"><X className="w-5 h-5" /></button>
              {submitted ? (
                <div className="text-center py-4">
                  <h3 className="font-display text-2xl font-bold mb-2">Bem-vindo! 🎉</h3>
                  <p className="text-muted-foreground">Seu cupom de 10% foi enviado para seu e-mail.</p>
                </div>
              ) : (
                <>
                  <div className="text-center mb-6">
                    <span className="text-primary font-display text-4xl font-bold">10% OFF</span>
                    <h3 className="font-display text-xl font-bold mt-2">na sua primeira compra</h3>
                    <p className="text-muted-foreground text-sm mt-2">Inscreva-se e receba ofertas exclusivas e lançamentos em primeira mão.</p>
                  </div>
                  <form onSubmit={handleSubmit} className="space-y-3">
                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Seu melhor e-mail" required className="w-full bg-secondary text-foreground placeholder:text-muted-foreground px-4 py-3 rounded text-sm outline-none focus:ring-1 focus:ring-primary" />
                    <button type="submit" className="w-full bg-primary text-primary-foreground font-display uppercase tracking-wider py-3 rounded text-sm font-semibold hover:opacity-90 transition-opacity">Quero meu desconto</button>
                  </form>
                </>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
