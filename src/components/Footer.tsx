import { Link } from "react-router-dom";
import { Instagram, Facebook, Twitter, Shield, Lock, Eye } from "lucide-react";
import { useStore } from "@/contexts/StoreContext";

import pixLogo from "@/assets/payment/pix.png";
import visaLogo from "@/assets/payment/visa.png";
import mastercardLogo from "@/assets/payment/mastercard.png";
import eloLogo from "@/assets/payment/elo.png";
import boletoLogo from "@/assets/payment/boleto.png";

const paymentMethods = [
  { src: pixLogo, alt: "PIX" },
  { src: visaLogo, alt: "Visa" },
  { src: mastercardLogo, alt: "Mastercard" },
  { src: eloLogo, alt: "Elo" },
  { src: boletoLogo, alt: "Boleto Bancário" },
];

export default function Footer() {
  const { settings } = useStore();
  const brandName = settings.store_name.replace(/\s+store$/i, "");

  return (
    <footer className="bg-card border-t border-border mt-20">
      <div className="container py-16 grid grid-cols-1 md:grid-cols-4 gap-10">
        <div>
          {settings.logo_url ? (
            <img src={settings.logo_url} alt={settings.store_name} className="h-10 w-auto object-contain mb-4" />
          ) : (
            <h3 className="font-display text-2xl font-bold tracking-wider mb-4">
              {brandName}<span className="text-primary">.</span>
            </h3>
          )}
          <p className="text-muted-foreground text-sm leading-relaxed">
            Streetwear & lifestyle premium. Estilo urbano com qualidade e atitude.
          </p>
        </div>

        <div>
          <h4 className="font-display text-sm uppercase tracking-wider mb-4 text-foreground">Institucional</h4>
          <ul className="space-y-2">
            <li><Link to="/termos" className="text-sm text-muted-foreground hover:text-primary transition-colors">Termos de Uso</Link></li>
            <li><Link to="/privacidade" className="text-sm text-muted-foreground hover:text-primary transition-colors">Política de Privacidade</Link></li>
            <li><Link to="/trocas" className="text-sm text-muted-foreground hover:text-primary transition-colors">Trocas e Devoluções</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-display text-sm uppercase tracking-wider mb-4 text-foreground">Atendimento</h4>
          <ul className="space-y-2">
            <li className="text-sm text-muted-foreground">{settings.contact_email}</li>
            <li className="text-sm text-muted-foreground">
              {settings.whatsapp_number ? `(${settings.whatsapp_number.slice(2, 4)}) ${settings.whatsapp_number.slice(4, 9)}-${settings.whatsapp_number.slice(9)}` : ""}
            </li>
            <li className="text-sm text-muted-foreground">Seg-Sex: 9h às 18h</li>
          </ul>
        </div>

        <div>
          <h4 className="font-display text-sm uppercase tracking-wider mb-4 text-foreground">Redes Sociais</h4>
          <div className="flex gap-4">
            {settings.instagram_url ? (
              <a href={settings.instagram_url} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors" aria-label="Instagram"><Instagram className="w-5 h-5" /></a>
            ) : (
              <span className="text-muted-foreground/40"><Instagram className="w-5 h-5" /></span>
            )}
            <span className="text-muted-foreground/40"><Facebook className="w-5 h-5" /></span>
            <span className="text-muted-foreground/40"><Twitter className="w-5 h-5" /></span>
          </div>
        </div>
      </div>

      {/* Payment & Security */}
      <div className="border-t border-border">
        <div className="container py-10 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="text-center md:text-left">
            <h4 className="font-display text-xs uppercase tracking-[0.2em] text-muted-foreground mb-4">Formas de Pagamento</h4>
            <div className="flex items-center justify-center md:justify-start gap-3 flex-wrap">
              {paymentMethods.map((pm) => (
                <div
                  key={pm.alt}
                  className="flex items-center justify-center h-10 w-14 rounded-md bg-secondary/60 border border-border p-1.5"
                  title={pm.alt}
                >
                  <img src={pm.src} alt={pm.alt} className="h-full w-full object-contain" />
                </div>
              ))}
            </div>
          </div>

          <div className="text-center md:text-right">
            <h4 className="font-display text-xs uppercase tracking-[0.2em] text-muted-foreground mb-4">Segurança & Privacidade</h4>
            <div className="flex items-center justify-center md:justify-end gap-5 flex-wrap">
              <div className="flex items-center gap-1.5 text-muted-foreground">
                <Lock className="w-4 h-4 text-primary" />
                <span className="text-xs">SSL 100% Seguro</span>
              </div>
              <div className="flex items-center gap-1.5 text-muted-foreground">
                <Shield className="w-4 h-4 text-primary" />
                <span className="text-xs">Compra Protegida</span>
              </div>
              <div className="flex items-center gap-1.5 text-muted-foreground">
                <Eye className="w-4 h-4 text-primary" />
                <span className="text-xs">LGPD</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="container py-4 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} {settings.store_name}. Todos os direitos reservados.
          {settings.cnpj_or_cpf && <span className="ml-2">CNPJ: {settings.cnpj_or_cpf}</span>}
        </div>
      </div>
    </footer>
  );
}
