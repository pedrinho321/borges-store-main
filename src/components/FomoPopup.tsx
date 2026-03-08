import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingBag } from "lucide-react";
import { useProducts } from "@/hooks/useProducts";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";

const fakeNames = ["Lucas M.", "Ana P.", "Pedro S.", "Julia R.", "Rafael C.", "Camila B.", "Thiago L.", "Larissa F."];
const fallbackCities = ["São Paulo", "Rio de Janeiro", "Curitiba", "Belo Horizonte", "Porto Alegre", "Brasília"];

function useCities() {
  return useQuery({
    queryKey: ["fomo-cities"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("get_distinct_cities");
      if (error) throw error;
      const cities = (data || []).map((r: { city: string; state: string }) => `${r.city}/${r.state}`);
      return cities.length > 0 ? cities : null;
    },
    staleTime: 5 * 60 * 1000,
  });
}

export default function FomoPopup() {
  const [show, setShow] = useState(false);
  const [data, setData] = useState<{ name: string; product: string; image: string | null; city: string }>({
    name: "", product: "", image: null, city: "",
  });
  const { data: products } = useProducts();
  const { data: realCities } = useCities();

  useEffect(() => {
    if (!products || products.length === 0) return;

    const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];
    const cities = realCities ?? fallbackCities;

    const showPopup = () => {
      const p = pick(products);
      setData({
        name: pick(fakeNames),
        product: p.name,
        image: p.image_urls?.[0] ?? null,
        city: pick(cities),
      });
      setShow(true);
      setTimeout(() => setShow(false), 5000);
    };

    const initialDelay = setTimeout(showPopup, 15000);
    const interval = setInterval(showPopup, 90000);
    return () => {
      clearTimeout(initialDelay);
      clearInterval(interval);
    };
  }, [products, realCities]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, x: -100 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -100 }}
          className="fixed bottom-24 left-4 z-50 bg-card border border-border rounded-lg p-3 shadow-lg max-w-[300px]"
        >
          <div className="flex items-center gap-3">
            {data.image ? (
              <img src={data.image} alt={data.product} className="w-10 h-10 rounded-full object-cover flex-shrink-0" />
            ) : (
              <div className="w-10 h-10 bg-primary/20 rounded-full flex items-center justify-center flex-shrink-0">
                <ShoppingBag className="w-5 h-5 text-primary" />
              </div>
            )}
            <div>
              <p className="text-xs text-foreground">
                <span className="font-semibold">{data.name}</span> de {data.city}
              </p>
              <p className="text-[11px] text-muted-foreground">
                comprou <span className="text-primary font-medium">{data.product}</span>
              </p>
              <p className="text-[10px] text-muted-foreground mt-0.5">há poucos minutos</p>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
