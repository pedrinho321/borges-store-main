import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useActiveBanners } from "@/hooks/useBanners";

interface HeroBannerProps {
  location?: string;
}

import hero1 from "@/assets/hero-1.jpg";
import hero2 from "@/assets/hero-2.jpg";
import hero3 from "@/assets/hero-3.jpg";

const fallbackSlides = [
  { image: hero1, title: "NOVA COLEÇÃO", subtitle: "Streetwear Premium", cta: "Explorar", href: "/catalogo?cat=roupas" },
  { image: hero2, title: "SNEAKER DROP", subtitle: "Os melhores tênis do mercado", cta: "Ver Tênis", href: "/catalogo?cat=tenis" },
  { image: hero3, title: "LIFESTYLE", subtitle: "Acessórios & Cuidados Premium", cta: "Descobrir", href: "/catalogo?cat=acessorios" },
];

export default function HeroBanner({ location = "home_hero" }: HeroBannerProps) {
  const { data: banners } = useActiveBanners(location);
  const [current, setCurrent] = useState(0);

  const slides = banners && banners.length > 0
    ? banners.map((b) => ({
        image: b.image_url,
        title: b.title || "",
        subtitle: b.subtitle || "",
        cta: b.cta_text || "Ver Mais",
        href: b.cta_href || "/catalogo",
      }))
    : fallbackSlides;

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrent((p) => (p + 1) % slides.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [slides.length]);

  const prev = () => setCurrent((p) => (p - 1 + slides.length) % slides.length);
  const next = () => setCurrent((p) => (p + 1) % slides.length);

  return (
    <div className="relative h-[60vh] md:h-[80vh] overflow-hidden">
      <AnimatePresence mode="wait">
        <motion.div
          key={current}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
          className="absolute inset-0"
        >
          <img src={slides[current].image} alt={slides[current].title} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-background/80 via-background/40 to-transparent" />
        </motion.div>
      </AnimatePresence>

      <div className="absolute inset-0 flex items-center">
        <div className="container">
          <motion.div key={`text-${current}`} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.6 }} className="max-w-lg">
            <p className="text-primary font-display text-sm md:text-base uppercase tracking-[0.3em] mb-2">{slides[current].title}</p>
            <h1 className="font-display text-4xl md:text-6xl lg:text-7xl font-bold uppercase leading-none mb-6">{slides[current].subtitle}</h1>
            <Link to={slides[current].href} className="inline-block bg-primary text-primary-foreground font-display uppercase tracking-wider px-8 py-3 text-sm font-semibold hover:opacity-90 transition-opacity">
              {slides[current].cta}
            </Link>
          </motion.div>
        </div>
      </div>

      <button onClick={prev} className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-background/30 backdrop-blur-sm rounded-full flex items-center justify-center text-foreground hover:bg-background/50 transition">
        <ChevronLeft className="w-5 h-5" />
      </button>
      <button onClick={next} className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-background/30 backdrop-blur-sm rounded-full flex items-center justify-center text-foreground hover:bg-background/50 transition">
        <ChevronRight className="w-5 h-5" />
      </button>

      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
        {slides.map((_, i) => (
          <button key={i} onClick={() => setCurrent(i)} className={`h-1 rounded-full transition-all ${i === current ? "w-8 bg-primary" : "w-4 bg-foreground/30"}`} />
        ))}
      </div>
    </div>
  );
}
