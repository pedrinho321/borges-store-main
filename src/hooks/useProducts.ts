import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

export type Product = Tables<"products"> & { item_type?: string | null };

export const formatPrice = (price: number) =>
  price.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

// Keep legacy categories for backwards compatibility
export const categories = [
  { id: "roupas", label: "Roupas", icon: "👕" },
  { id: "tenis", label: "Tênis", icon: "👟" },
  { id: "chinelos", label: "Chinelos", icon: "🩴" },
  { id: "bones", label: "Bonés", icon: "🧢" },
  { id: "relogios", label: "Relógios", icon: "⌚" },
  { id: "acessorios", label: "Acessórios", icon: "💍" },
] as const;

// Variation presets per category
export const categoryVariations: Record<string, { label: string; options: string[] }> = {
  roupas: { label: "Tamanho", options: ["P", "M", "G", "GG"] },
  tenis: { label: "Numeração", options: ["38", "39", "40", "41", "42", "43", "44"] },
  chinelos: { label: "Numeração", options: ["38", "39", "40", "41", "42", "43", "44"] },
  bones: { label: "Tamanho", options: ["Tamanho Único"] },
  relogios: { label: "Modelo", options: ["Mostrador Preto", "Bezel Pepsi", "Pulseira de Aço", "Pulseira de Couro"] },
  acessorios: { label: "Tamanho", options: ["Tamanho Único"] },
  // New categories
  vestuario: { label: "Tamanho", options: ["P", "M", "G", "GG"] },
  calcados: { label: "Numeração", options: ["38", "39", "40", "41", "42", "43", "44"] },
  perfumaria: { label: "Volume", options: ["50ml", "100ml", "200ml"] },
  "itens-utilitarios": { label: "Tamanho", options: ["Tamanho Único"] },
};

export function useProducts() {
  return useQuery({
    queryKey: ["products"],
    queryFn: async () => {
      const { data, error } = await supabase.from("products").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data as Product[];
    },
  });
}

export function useProduct(id: string | undefined) {
  return useQuery({
    queryKey: ["product", id],
    queryFn: async () => {
      if (!id) return null;
      const { data, error } = await supabase.from("products").select("*").eq("id", id).single();
      if (error) throw error;
      return data as Product;
    },
    enabled: !!id,
  });
}

export function useFeaturedProducts() {
  return useQuery({
    queryKey: ["products", "featured"],
    queryFn: async () => {
      const { data, error } = await supabase.from("products").select("*").eq("is_featured", true).limit(8);
      if (error) throw error;
      return data as Product[];
    },
  });
}

export function useNewArrivals() {
  return useQuery({
    queryKey: ["products", "new-arrivals"],
    queryFn: async () => {
      const { data, error } = await supabase.from("products").select("*").eq("is_new_arrival", true).limit(8);
      if (error) throw error;
      return data as Product[];
    },
  });
}

export function useRelatedProducts(productId: string, category: string) {
  return useQuery({
    queryKey: ["products", "related", productId, category],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("category", category)
        .neq("id", productId)
        .limit(4);
      if (error) throw error;
      return data as Product[];
    },
  });
}
