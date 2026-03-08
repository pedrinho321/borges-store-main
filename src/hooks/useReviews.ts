import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import type { Tables } from "@/integrations/supabase/types";

export type Review = Tables<"reviews"> & { reviewer_name?: string; is_verified_buyer?: boolean };

export function useReviews(productId: string) {
  return useQuery({
    queryKey: ["reviews", productId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("reviews")
        .select("*")
        .eq("product_id", productId)
        .order("created_at", { ascending: false });
      if (error) throw error;

      const userIds = [...new Set(data.map((r) => r.user_id))];
      const { data: profiles } = await supabase
        .from("profiles")
        .select("id, full_name")
        .in("id", userIds);

      const profileMap = new Map(profiles?.map((p) => [p.id, p.full_name]) || []);

      // All reviews in this table are from verified buyers (RLS enforces it)
      return data.map((r) => ({
        ...r,
        reviewer_name: profileMap.get(r.user_id) || "Cliente",
        is_verified_buyer: true,
      })) as Review[];
    },
  });
}

/** Check if current user has a delivered order containing this product */
export function useCanReview(productId: string) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["can-review", productId, user?.id],
    queryFn: async () => {
      if (!user) return false;
      const { data } = await supabase
        .from("orders")
        .select("id, order_items!inner(product_id)")
        .eq("user_id", user.id)
        .eq("detailed_status", "Entregue")
        .eq("order_items.product_id", productId)
        .limit(1);
      return (data && data.length > 0) || false;
    },
    enabled: !!user,
  });
}

export function useCreateReview() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ productId, rating, comment, imageFile }: {
      productId: string; rating: number; comment: string; imageFile?: File;
    }) => {
      if (!user) throw new Error("Not authenticated");

      let image_url: string | null = null;
      if (imageFile) {
        const ext = imageFile.name.split(".").pop();
        const path = `${user.id}/${Date.now()}.${ext}`;
        const { error: uploadError } = await supabase.storage.from("reviews-images").upload(path, imageFile);
        if (uploadError) throw uploadError;
        const { data: { publicUrl } } = supabase.storage.from("reviews-images").getPublicUrl(path);
        image_url = publicUrl;
      }

      const { error } = await supabase.from("reviews").insert({
        product_id: productId,
        user_id: user.id,
        rating,
        comment,
        image_url,
      });
      if (error) throw error;
    },
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ["reviews", vars.productId] });
      queryClient.invalidateQueries({ queryKey: ["can-review", vars.productId] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });
}
