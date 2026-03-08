import { useState } from "react";
import { useReviews, useCreateReview, useCanReview } from "@/hooks/useReviews";
import { useAuth } from "@/contexts/AuthContext";
import { Star, Camera, BadgeCheck, ShieldAlert } from "lucide-react";
import { toast } from "sonner";

export default function ReviewSection({ productId }: { productId: string }) {
  const { data: reviews, isLoading } = useReviews(productId);
  const { data: canReview } = useCanReview(productId);
  const createReview = useCreateReview();
  const { user } = useAuth();
  const [showForm, setShowForm] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createReview.mutateAsync({ productId, rating, comment, imageFile: imageFile || undefined });
      toast.success("Avaliação enviada!");
      setShowForm(false);
      setComment("");
      setRating(5);
      setImageFile(null);
    } catch {
      toast.error("Erro ao enviar avaliação");
    }
  };

  return (
    <section className="mt-16">
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-display text-2xl font-bold uppercase tracking-wider">
          Avaliações {reviews?.length ? `(${reviews.length})` : ""}
        </h2>
        {user && canReview && !showForm && (
          <button onClick={() => setShowForm(true)} className="text-sm text-primary hover:underline">
            Escrever avaliação
          </button>
        )}
      </div>

      {/* Message for non-buyers */}
      {user && !canReview && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground bg-secondary rounded p-3 mb-6">
          <ShieldAlert className="w-4 h-4 flex-shrink-0" />
          <span>Apenas clientes que adquiriram este produto podem avaliá-lo.</span>
        </div>
      )}
      {!user && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground bg-secondary rounded p-3 mb-6">
          <ShieldAlert className="w-4 h-4 flex-shrink-0" />
          <span>Faça login e compre este produto para poder avaliá-lo.</span>
        </div>
      )}

      {showForm && (
        <form onSubmit={handleSubmit} className="border border-border rounded p-4 mb-6 space-y-4">
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} type="button" onClick={() => setRating(n)}>
                <Star className={`w-6 h-6 ${n <= rating ? "fill-primary text-primary" : "text-muted"}`} />
              </button>
            ))}
          </div>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Conte sua experiência com o produto..."
            rows={3}
            className="w-full bg-secondary text-foreground placeholder:text-muted-foreground px-4 py-2 rounded text-sm outline-none focus:ring-1 focus:ring-primary"
          />
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer hover:text-foreground">
              <Camera className="w-4 h-4" />
              {imageFile ? imageFile.name : "Adicionar foto"}
              <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] || null)} className="hidden" />
            </label>
          </div>
          <div className="flex gap-3">
            <button type="submit" disabled={createReview.isPending} className="bg-primary text-primary-foreground px-6 py-2 rounded text-sm font-semibold hover:opacity-90 disabled:opacity-50">
              {createReview.isPending ? "Enviando..." : "Enviar"}
            </button>
            <button type="button" onClick={() => setShowForm(false)} className="text-sm text-muted-foreground">Cancelar</button>
          </div>
        </form>
      )}

      {isLoading ? (
        <p className="text-muted-foreground text-sm">Carregando avaliações...</p>
      ) : reviews?.length === 0 ? (
        <p className="text-muted-foreground text-sm">Nenhuma avaliação ainda.</p>
      ) : (
        <div className="space-y-4">
          {reviews?.map((review) => (
            <div key={review.id} className="border border-border rounded p-4">
              <div className="flex items-center gap-3 mb-2">
                <div className="flex">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star key={n} className={`w-4 h-4 ${n <= review.rating ? "fill-primary text-primary" : "text-muted"}`} />
                  ))}
                </div>
                <span className="text-xs text-muted-foreground">
                  {review.reviewer_name || "Cliente"} • {new Date(review.created_at).toLocaleDateString("pt-BR")}
                </span>
                {review.is_verified_buyer && (
                  <span className="flex items-center gap-1 text-xs text-green-500">
                    <BadgeCheck className="w-3.5 h-3.5" /> Comprador Verificado
                  </span>
                )}
              </div>
              {review.comment && <p className="text-sm text-foreground/80">{review.comment}</p>}
              {review.image_url && (
                <img src={review.image_url} alt="Review" className="mt-3 w-32 h-32 object-cover rounded" />
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
