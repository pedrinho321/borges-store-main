import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { Plus, Trash2, Ticket, Percent, DollarSign, CalendarClock } from "lucide-react";

interface Coupon {
  id: string;
  code: string;
  discount_type: string;
  discount_value: number;
  min_purchase: number | null;
  max_uses: number | null;
  used_count: number;
  is_active: boolean;
  expires_at: string | null;
  created_at: string;
}

export default function AdminCouponsPage() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [code, setCode] = useState("");
  const [discountType, setDiscountType] = useState("percentage");
  const [discountValue, setDiscountValue] = useState("");
  const [minPurchase, setMinPurchase] = useState("");
  const [maxUses, setMaxUses] = useState("");
  const [expiresAt, setExpiresAt] = useState("");

  const { data: coupons, isLoading } = useQuery({
    queryKey: ["admin-coupons"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("coupons")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as unknown as Coupon[];
    },
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      const payload: Record<string, unknown> = {
        code: code.toUpperCase().trim(),
        discount_type: discountType,
        discount_value: parseFloat(discountValue),
      };
      if (minPurchase) payload.min_purchase = parseFloat(minPurchase);
      if (maxUses) payload.max_uses = parseInt(maxUses);
      if (expiresAt) payload.expires_at = new Date(expiresAt).toISOString();

      const { error } = await supabase.from("coupons").insert([payload as any]);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-coupons"] });
      toast.success("Cupom criado!");
      resetForm();
    },
    onError: (err: Error) => {
      toast.error(err.message.includes("duplicate") ? "Código já existe" : "Erro ao criar cupom");
    },
  });

  const toggleMutation = useMutation({
    mutationFn: async ({ id, is_active }: { id: string; is_active: boolean }) => {
      const { error } = await supabase.from("coupons").update({ is_active }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-coupons"] }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("coupons").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-coupons"] });
      toast.success("Cupom excluído");
    },
  });

  const resetForm = () => {
    setShowForm(false);
    setCode("");
    setDiscountType("percentage");
    setDiscountValue("");
    setMinPurchase("");
    setMaxUses("");
    setExpiresAt("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || !discountValue) {
      toast.error("Preencha código e valor do desconto");
      return;
    }
    createMutation.mutate();
  };

  const isExpired = (date: string | null) => {
    if (!date) return false;
    return new Date(date) < new Date();
  };

  const formatDate = (date: string | null) => {
    if (!date) return "Sem validade";
    return new Date(date).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="font-display text-xl font-bold uppercase tracking-wider">Cupons & Promoções</h2>
          <p className="text-sm text-muted-foreground mt-1">Gerencie cupons de desconto da loja</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)} variant={showForm ? "secondary" : "default"}>
          <Plus className="w-4 h-4 mr-1" />
          {showForm ? "Cancelar" : "Novo Cupom"}
        </Button>
      </div>

      {/* Create Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-card border border-border rounded-lg p-6 mb-8 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Code */}
            <div>
              <label className="font-display text-xs uppercase tracking-wider text-muted-foreground mb-1.5 block">
                Código do Cupom
              </label>
              <div className="relative">
                <Ticket className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="BORGES10"
                  className="pl-9 uppercase font-mono"
                />
              </div>
            </div>

            {/* Discount Type */}
            <div>
              <label className="font-display text-xs uppercase tracking-wider text-muted-foreground mb-1.5 block">
                Tipo de Desconto
              </label>
              <Select value={discountType} onValueChange={setDiscountType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="percentage">
                    <span className="flex items-center gap-2">
                      <Percent className="w-3.5 h-3.5" /> Porcentagem (%)
                    </span>
                  </SelectItem>
                  <SelectItem value="fixed">
                    <span className="flex items-center gap-2">
                      <DollarSign className="w-3.5 h-3.5" /> Valor Fixo (R$)
                    </span>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Value */}
            <div>
              <label className="font-display text-xs uppercase tracking-wider text-muted-foreground mb-1.5 block">
                Valor do Desconto
              </label>
              <Input
                type="number"
                value={discountValue}
                onChange={(e) => setDiscountValue(e.target.value)}
                placeholder={discountType === "percentage" ? "10" : "25.00"}
                min="0"
                step="0.01"
              />
            </div>

            {/* Min Purchase */}
            <div>
              <label className="font-display text-xs uppercase tracking-wider text-muted-foreground mb-1.5 block">
                Compra Mínima (R$)
              </label>
              <Input
                type="number"
                value={minPurchase}
                onChange={(e) => setMinPurchase(e.target.value)}
                placeholder="0 (sem mínimo)"
                min="0"
                step="0.01"
              />
            </div>

            {/* Max Uses */}
            <div>
              <label className="font-display text-xs uppercase tracking-wider text-muted-foreground mb-1.5 block">
                Limite de Usos
              </label>
              <Input
                type="number"
                value={maxUses}
                onChange={(e) => setMaxUses(e.target.value)}
                placeholder="Ilimitado"
                min="1"
              />
            </div>

            {/* Expires At */}
            <div>
              <label className="font-display text-xs uppercase tracking-wider text-muted-foreground mb-1.5 block">
                Validade
              </label>
              <div className="relative">
                <CalendarClock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  type="date"
                  value={expiresAt}
                  onChange={(e) => setExpiresAt(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <Button type="submit" disabled={createMutation.isPending}>
              {createMutation.isPending ? "Criando..." : "Criar Cupom"}
            </Button>
          </div>
        </form>
      )}

      {/* Coupons List */}
      {isLoading ? (
        <p className="text-muted-foreground text-center py-12">Carregando cupons...</p>
      ) : !coupons?.length ? (
        <div className="text-center py-16 border border-dashed border-border rounded-lg">
          <Ticket className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground">Nenhum cupom cadastrado</p>
          <p className="text-xs text-muted-foreground mt-1">Crie seu primeiro cupom de desconto</p>
        </div>
      ) : (
        <div className="border border-border rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-secondary/50 border-b border-border">
                  <th className="text-left px-4 py-3 font-display text-xs uppercase tracking-wider text-muted-foreground">
                    Código
                  </th>
                  <th className="text-left px-4 py-3 font-display text-xs uppercase tracking-wider text-muted-foreground">
                    Desconto
                  </th>
                  <th className="text-left px-4 py-3 font-display text-xs uppercase tracking-wider text-muted-foreground hidden md:table-cell">
                    Mín. Compra
                  </th>
                  <th className="text-left px-4 py-3 font-display text-xs uppercase tracking-wider text-muted-foreground hidden lg:table-cell">
                    Usos
                  </th>
                  <th className="text-left px-4 py-3 font-display text-xs uppercase tracking-wider text-muted-foreground hidden sm:table-cell">
                    Validade
                  </th>
                  <th className="text-center px-4 py-3 font-display text-xs uppercase tracking-wider text-muted-foreground">
                    Ativo
                  </th>
                  <th className="text-right px-4 py-3 font-display text-xs uppercase tracking-wider text-muted-foreground">
                    Ações
                  </th>
                </tr>
              </thead>
              <tbody>
                {coupons.map((coupon) => {
                  const expired = isExpired(coupon.expires_at);
                  const exhausted =
                    coupon.max_uses !== null && coupon.used_count >= coupon.max_uses;

                  return (
                    <tr
                      key={coupon.id}
                      className={`border-b border-border last:border-0 transition-colors hover:bg-secondary/20 ${
                        expired || exhausted ? "opacity-50" : ""
                      }`}
                    >
                      <td className="px-4 py-3">
                        <span className="font-mono font-bold text-primary tracking-wider">
                          {coupon.code}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {coupon.discount_type === "percentage" ? (
                          <span className="flex items-center gap-1">
                            <Percent className="w-3 h-3 text-muted-foreground" />
                            {coupon.discount_value}%
                          </span>
                        ) : (
                          <span>R$ {coupon.discount_value.toFixed(2)}</span>
                        )}
                      </td>
                      <td className="px-4 py-3 hidden md:table-cell text-muted-foreground">
                        {coupon.min_purchase ? `R$ ${Number(coupon.min_purchase).toFixed(2)}` : "—"}
                      </td>
                      <td className="px-4 py-3 hidden lg:table-cell text-muted-foreground">
                        {coupon.max_uses
                          ? `${coupon.used_count}/${coupon.max_uses}`
                          : `${coupon.used_count} (∞)`}
                      </td>
                      <td className="px-4 py-3 hidden sm:table-cell">
                        <span
                          className={`text-xs ${
                            expired
                              ? "text-destructive font-semibold"
                              : "text-muted-foreground"
                          }`}
                        >
                          {expired ? "Expirado" : formatDate(coupon.expires_at)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <Switch
                          checked={coupon.is_active}
                          onCheckedChange={(checked) =>
                            toggleMutation.mutate({ id: coupon.id, is_active: checked })
                          }
                        />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            if (confirm("Excluir este cupom?")) {
                              deleteMutation.mutate(coupon.id);
                            }
                          }}
                          className="text-destructive hover:text-destructive hover:bg-destructive/10"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
