// Complete menu tree structure for the mega menu
export interface MenuItem {
  label: string;
  children?: MenuItem[];
}

export interface MenuCategory {
  label: string;
  slug: string;
  type: "mega" | "dropdown" | "link";
  columns?: { title?: string; items: MenuItem[] }[];
  items?: MenuItem[];
}

export const menuStructure: MenuCategory[] = [
  {
    label: "Vestuário",
    slug: "vestuario",
    type: "mega",
    columns: [
      { items: [{ label: "Conjuntos" }] },
      {
        title: "Camisas",
        items: [
          { label: "Grife" },
          { label: "Polo" },
          { label: "Premium" },
          { label: "Street" },
          { label: "Xadrez" },
          { label: "Regatas" },
          { label: "Camisa de Time" },
        ],
      },
      {
        title: "Shorts & Calças",
        items: [
          { label: "Shorts Sarja" },
          { label: "Shorts Linho" },
          { label: "Shorts Jeans" },
          { label: "Shorts Elastano" },
          { label: "Calças" },
        ],
      },
      {
        items: [
          { label: "Casacos e Suéters" },
          { label: "Cuecas" },
        ],
      },
    ],
  },
  {
    label: "Acessórios",
    slug: "acessorios",
    type: "mega",
    columns: [
      { items: [{ label: "Correntes" }, { label: "Óculos" }] },
      { items: [{ label: "Bonés" }, { label: "Relógios" }] },
      { items: [{ label: "Pulseiras" }, { label: "Brincos" }] },
      { items: [{ label: "Bag" }] },
    ],
  },
  {
    label: "Calçados",
    slug: "calcados",
    type: "dropdown",
    items: [{ label: "Tênis" }, { label: "Chinelos" }],
  },
  {
    label: "Perfumaria",
    slug: "perfumaria",
    type: "link",
  },
  {
    label: "Itens Utilitários",
    slug: "itens-utilitarios",
    type: "link",
  },
];

// Helper to build catalog URL from menu selection
const normalize = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, "-");

export function buildCatalogUrl(
  category: string,
  subcategory?: string,
  itemType?: string
): string {
  const params = new URLSearchParams();
  params.set("categoria", normalize(category));
  if (subcategory) params.set("subcategoria", normalize(subcategory));
  if (itemType) params.set("tipo", normalize(itemType));
  return `/catalogo?${params.toString()}`;
}

// Map from menu labels to DB category/subcategory/item_type values
// This helps the catalog page filter correctly
export const categorySlugMap: Record<string, string> = {
  vestuario: "vestuario",
  acessorios: "acessorios",
  calcados: "calcados",
  perfumaria: "perfumaria",
  "itens-utilitarios": "itens-utilitarios",
};

// Admin: cascading dropdown data
export const adminCategories = [
  "Vestuário",
  "Acessórios",
  "Calçados",
  "Perfumaria",
  "Itens Utilitários",
];

export const adminSubcategories: Record<string, string[]> = {
  Vestuário: ["Conjuntos", "Camisas", "Shorts", "Calças", "Casacos e Suéters", "Cuecas"],
  Acessórios: ["Correntes", "Óculos", "Bonés", "Relógios", "Pulseiras", "Brincos", "Bag"],
  Calçados: ["Tênis", "Chinelos"],
  Perfumaria: [],
  "Itens Utilitários": [],
};

export const adminItemTypes: Record<string, string[]> = {
  Camisas: ["Grife", "Polo", "Premium", "Street", "Xadrez", "Regatas", "Camisa de Time"],
  Shorts: ["Sarja", "Linho", "Jeans", "Elastano"],
};

// Variation presets per top-level category (for size options in admin)
export const adminCategoryVariations: Record<string, { label: string; options: string[] }> = {
  Vestuário: { label: "Tamanho", options: ["P", "M", "G", "GG"] },
  Calçados: { label: "Numeração", options: ["38", "39", "40", "41", "42", "43", "44"] },
  Acessórios: { label: "Tamanho", options: ["Tamanho Único"] },
  Perfumaria: { label: "Volume", options: ["50ml", "100ml", "200ml"] },
  "Itens Utilitários": { label: "Tamanho", options: ["Tamanho Único"] },
};
