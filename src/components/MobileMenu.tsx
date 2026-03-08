import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { X, ChevronDown, LogOut, Shield } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { useStore } from "@/contexts/StoreContext";
import { menuStructure, buildCatalogUrl } from "@/data/menuStructure";

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function MobileMenu({ open, onClose }: Props) {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const { user, isAdmin, signOut } = useAuth();
  const { settings } = useStore();
  const navigate = useNavigate();
  const brandName = settings.store_name.replace(/\s+store$/i, "");

  const handleNav = (url: string) => {
    navigate(url);
    onClose();
  };

  const toggleAccordion = (i: number) => {
    setExpandedIndex(expandedIndex === i ? null : i);
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50"
            onClick={onClose}
          />
          <motion.div
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "tween", duration: 0.3 }}
            className="fixed top-0 left-0 h-full w-80 bg-card z-50 p-6 overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-10">
              {settings.logo_url ? (
                <img src={settings.logo_url} alt={settings.store_name} className="h-7 w-auto object-contain" />
              ) : (
                <span className="font-display text-xl font-bold tracking-wider">
                  {brandName}<span className="text-primary">.</span>
                </span>
              )}
              <button onClick={onClose}><X className="w-6 h-6 text-foreground" /></button>
            </div>

            <nav className="flex flex-col gap-1">
              <Link to="/" onClick={onClose} className="font-display text-lg uppercase tracking-wider text-foreground hover:text-primary transition-colors py-2">
                Início
              </Link>

              {menuStructure.map((cat, i) => {
                const hasChildren = cat.type !== "link";
                return (
                  <div key={cat.slug}>
                    {hasChildren ? (
                      <button
                        onClick={() => toggleAccordion(i)}
                        className="flex items-center justify-between w-full font-display text-lg uppercase tracking-wider text-foreground hover:text-primary transition-colors py-2"
                      >
                        {cat.label}
                        <ChevronDown className={`w-4 h-4 transition-transform ${expandedIndex === i ? "rotate-180" : ""}`} />
                      </button>
                    ) : (
                      <button
                        onClick={() => handleNav(buildCatalogUrl(cat.slug))}
                        className="font-display text-lg uppercase tracking-wider text-foreground hover:text-primary transition-colors py-2 text-left w-full"
                      >
                        {cat.label}
                      </button>
                    )}

                    <AnimatePresence>
                      {expandedIndex === i && hasChildren && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden pl-4"
                        >
                          {cat.type === "mega" && cat.columns?.map((col, ci) => (
                            <div key={ci} className="mb-3">
                              {col.title && (
                                <p className="text-[10px] font-display uppercase tracking-widest text-muted-foreground mb-1">{col.title}</p>
                              )}
                              {col.items.map((item) => (
                                <button
                                  key={item.label}
                                  onClick={() => {
                                    if (col.title) {
                                      handleNav(buildCatalogUrl(cat.slug, col.title, item.label));
                                    } else {
                                      handleNav(buildCatalogUrl(cat.slug, item.label));
                                    }
                                  }}
                                  className="block text-sm text-muted-foreground hover:text-primary transition-colors py-1"
                                >
                                  {item.label}
                                </button>
                              ))}
                            </div>
                          ))}

                          {cat.type === "dropdown" && cat.items?.map((item) => (
                            <button
                              key={item.label}
                              onClick={() => handleNav(buildCatalogUrl(cat.slug, item.label))}
                              className="block text-sm text-muted-foreground hover:text-primary transition-colors py-1"
                            >
                              {item.label}
                            </button>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}

              <Link to="/lookbook" onClick={onClose} className="font-display text-lg uppercase tracking-wider text-foreground hover:text-primary transition-colors py-2">
                Lookbook
              </Link>

              <hr className="border-border my-2" />

              {user ? (
                <>
                  <Link to="/conta" onClick={onClose} className="font-display text-lg uppercase tracking-wider text-foreground hover:text-primary transition-colors py-2">Minha Conta</Link>
                  <Link to="/wishlist" onClick={onClose} className="font-display text-lg uppercase tracking-wider text-foreground hover:text-primary transition-colors py-2">Favoritos</Link>
                  {isAdmin && (
                    <Link to="/admin/produtos" onClick={onClose} className="font-display text-lg uppercase tracking-wider text-primary py-2">
                      <Shield className="w-4 h-4 inline mr-2" />Painel Admin
                    </Link>
                  )}
                  <button onClick={() => { signOut(); onClose(); }} className="flex items-center gap-2 font-display text-lg uppercase tracking-wider text-muted-foreground hover:text-foreground py-2">
                    <LogOut className="w-5 h-5" /> Sair
                  </button>
                </>
              ) : (
                <Link to="/auth" onClick={onClose} className="font-display text-lg uppercase tracking-wider text-primary py-2">Entrar / Cadastrar</Link>
              )}
            </nav>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
