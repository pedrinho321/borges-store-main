import { useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { menuStructure, buildCatalogUrl, type MenuCategory } from "@/data/menuStructure";
import { ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function DesktopMegaMenu() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const navigate = useNavigate();

  const handleEnter = (i: number) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setOpenIndex(i);
  };

  const handleLeave = () => {
    timeoutRef.current = setTimeout(() => setOpenIndex(null), 150);
  };

  const handleLinkClick = (cat: MenuCategory, sub?: string, itemType?: string) => {
    navigate(buildCatalogUrl(cat.slug, sub, itemType));
    setOpenIndex(null);
  };

  return (
    <nav className="hidden lg:flex items-center gap-1">
      {menuStructure.map((cat, i) => (
        <div
          key={cat.slug}
          className="relative"
          onMouseEnter={() => (cat.type !== "link" ? handleEnter(i) : undefined)}
          onMouseLeave={handleLeave}
        >
          {cat.type === "link" ? (
            <Link
              to={buildCatalogUrl(cat.slug)}
              className="px-4 py-2 text-xs font-display uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors"
            >
              {cat.label}
            </Link>
          ) : (
            <button
              onClick={() => handleLinkClick(cat)}
              className="flex items-center gap-1 px-4 py-2 text-xs font-display uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors"
            >
              {cat.label}
              <ChevronDown className={`w-3 h-3 transition-transform ${openIndex === i ? "rotate-180" : ""}`} />
            </button>
          )}

          <AnimatePresence>
            {openIndex === i && cat.type === "mega" && cat.columns && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.15 }}
                className="absolute left-1/2 -translate-x-1/2 top-full pt-2 z-50"
                onMouseEnter={() => handleEnter(i)}
                onMouseLeave={handleLeave}
              >
                <div className="bg-zinc-950 border border-zinc-800 rounded-lg shadow-2xl p-6 min-w-[520px] grid grid-cols-4 gap-6">
                  {cat.columns.map((col, ci) => (
                    <div key={ci}>
                      {col.title && (
                        <h4 className="text-[10px] font-display uppercase tracking-widest text-zinc-500 mb-3">
                          {col.title}
                        </h4>
                      )}
                      <ul className="space-y-2">
                        {col.items.map((item) => (
                          <li key={item.label}>
                            <button
                              onClick={() => {
                                // Determine subcategory & item_type from context
                                if (col.title) {
                                  // col.title is the subcategory, item.label is the item_type
                                  handleLinkClick(cat, col.title, item.label);
                                } else {
                                  // item.label is the subcategory
                                  handleLinkClick(cat, item.label);
                                }
                              }}
                              className="text-sm text-zinc-300 hover:text-primary transition-colors whitespace-nowrap"
                            >
                              {item.label}
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {openIndex === i && cat.type === "dropdown" && cat.items && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.15 }}
                className="absolute left-1/2 -translate-x-1/2 top-full pt-2 z-50"
                onMouseEnter={() => handleEnter(i)}
                onMouseLeave={handleLeave}
              >
                <div className="bg-zinc-950 border border-zinc-800 rounded-lg shadow-2xl p-4 min-w-[160px]">
                  <ul className="space-y-2">
                    {cat.items.map((item) => (
                      <li key={item.label}>
                        <button
                          onClick={() => handleLinkClick(cat, item.label)}
                          className="text-sm text-zinc-300 hover:text-primary transition-colors whitespace-nowrap"
                        >
                          {item.label}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
    </nav>
  );
}
