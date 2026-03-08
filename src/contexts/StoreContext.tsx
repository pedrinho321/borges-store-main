import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface StoreSettings {
  id: string;
  store_name: string;
  logo_url: string | null;
  favicon_url: string | null;
  primary_color: string;
  whatsapp_number: string;
  contact_email: string;
  instagram_url: string | null;
  cnpj_or_cpf: string | null;
}

const defaultSettings: StoreSettings = {
  id: "",
  store_name: "Sua Loja",
  logo_url: null,
  favicon_url: null,
  primary_color: "#c8922a",
  whatsapp_number: "5511999999999",
  contact_email: "contato@sualoja.com",
  instagram_url: null,
  cnpj_or_cpf: null,
};

interface StoreContextType {
  settings: StoreSettings;
  loading: boolean;
  refetch: () => Promise<void>;
}

const StoreContext = createContext<StoreContextType>({
  settings: defaultSettings,
  loading: true,
  refetch: async () => {},
});

export const useStore = () => useContext(StoreContext);

function hexToHsl(hex: string): string {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }
  return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<StoreSettings>(defaultSettings);
  const [loading, setLoading] = useState(true);

  const fetchSettings = async () => {
    const { data } = await supabase
      .from("store_settings")
      .select("*")
      .limit(1)
      .single();
    if (data) {
      setSettings(data as StoreSettings);
      const hsl = hexToHsl(data.primary_color || "#c8922a");
      document.documentElement.style.setProperty("--primary", hsl);
      document.documentElement.style.setProperty("--accent", hsl);
      document.documentElement.style.setProperty("--ring", hsl);
      document.documentElement.style.setProperty("--sidebar-primary", hsl);
      document.documentElement.style.setProperty("--sidebar-ring", hsl);
      document.title = data.store_name || "Sua Loja";
      // Dynamic favicon
      const faviconLink = document.querySelector("link[rel='icon']") as HTMLLinkElement | null;
      if (faviconLink) {
        faviconLink.href = data.favicon_url || "/favicon.ico";
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  return (
    <StoreContext.Provider value={{ settings, loading, refetch: fetchSettings }}>
      {children}
    </StoreContext.Provider>
  );
}
