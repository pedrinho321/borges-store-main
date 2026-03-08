import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

export type Banner = Tables<"banners">;

export function useActiveBanners(location?: string) {
  return useQuery({
    queryKey: ["banners", "active", location],
    queryFn: async () => {
      const now = new Date().toISOString();
      let query = supabase
        .from("banners")
        .select("*")
        .eq("is_active", true)
        .or(`start_date.is.null,start_date.lte.${now}`)
        .or(`end_date.is.null,end_date.gte.${now}`)
        .order("sort_order");

      if (location) {
        query = query.eq("location", location);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data as Banner[];
    },
  });
}
