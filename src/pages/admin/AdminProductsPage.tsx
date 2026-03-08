import { useState } from "react";
import { useProducts, formatPrice } from "@/hooks/useProducts";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Trash2, AlertTriangle, Upload } from "lucide-react";
import {
  adminCategories,
  adminSubcategories,
  adminItemTypes,
  adminCategoryVariations,
} from "@/data/menuStructure";

export default function AdminProductsPage() {
  const { data: products, isLoading } = useProducts();
  const queryClient = useQueryClient();
  const [editId, setEditId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    name: "", brand: "BORGES", description: "", price: "", original_price: "",
    stock_quantity: "", category: "Vestuário", subcategory: "", item_type: "",
    is_featured: false, is_new_arrival: false,
    size_options: "" as string, color_options: "",
  });
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [useCustomVariations, setUseCustomVariations] = useState(false);

  const currentVariation = adminCategoryVariations[form.category];
  const availableSubcats = adminSubcategories[form.category] || [];
  const availableItemTypes = adminItemTypes[form.subcategory] || [];

  const resetForm = () => {
    setForm({ name: "", brand: "BORGES", description: "", price: "", original_price: "", stock_quantity: "", category: "Vestuário", subcategory: "", item_type: "", is_featured: false, is_new_arrival: false, size_options: "", color_options: "" });
    setImageFiles([]);
    setEditId(null);
    setShowForm(false);
    setUseCustomVariations(false);
  };

  const startEdit = (p: any) => {
    setForm({
      name: p.name, brand: p.brand, description: p.description || "", price: String(p.price),
      original_price: p.original_price ? String(p.original_price) : "", stock_quantity: String(p.stock_quantity),
      category: p.category, subcategory: p.subcategory || "", item_type: (p as any).item_type || "",
      is_featured: p.is_featured, is_new_arrival: p.is_new_arrival,
      size_options: (p.size_options || []).join(", "), color_options: (p.color_options || []).join(", "),
    });
    setEditId(p.id);
    setShowForm(true);
    setUseCustomVariations(true);
  };

  const handleCategoryChange = (cat: string) => {
    const variation = adminCategoryVariations[cat];
    setForm({
      ...form,
      category: cat,
      subcategory: "",
      item_type: "",
      size_options: variation ? variation.options.join(", ") : "",
    });
    setUseCustomVariations(false);
  };

  const handleSubcategoryChange = (sub: string) => {
    setForm({ ...form, subcategory: sub, item_type: "" });
  };

  const handleSave = async () => {
    const payload: any = {
      name: form.name, brand: form.brand, description: form.description,
      price: parseFloat(form.price), original_price: form.original_price ? parseFloat(form.original_price) : null,
      stock_quantity: parseInt(form.stock_quantity) || 0,
      category: form.category, subcategory: form.subcategory || null,
      item_type: form.item_type || null,
      is_featured: form.is_featured, is_new_arrival: form.is_new_arrival,
      size_options: form.size_options.split(",").map((s) => s.trim()).filter(Boolean),
      color_options: form.color_options.split(",").map((s) => s.trim()).filter(Boolean),
    };

    if (imageFiles.length > 0) {
      const urls: string[] = [];
      for (const file of imageFiles) {
        const ext = file.name.split(".").pop();
        const path = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
        const { error: uploadErr } = await supabase.storage.from("products-images").upload(path, file);
        if (uploadErr) { toast.error(`Erro no upload: ${file.name}`); return; }
        const { data: { publicUrl } } = supabase.storage.from("products-images").getPublicUrl(path);
        urls.push(publicUrl);
      }
      payload.image_urls = urls;
    }

    if (editId) {
      const { error } = await supabase.from("products").update(payload).eq("id", editId);
      if (error) return toast.error(error.message);
      toast.success("Produto atualizado!");
    } else {
      if (!payload.image_urls) payload.image_urls = [];
      const { error } = await supabase.from("products").insert(payload);
      if (error) return toast.error(error.message);
      toast.success("Produto criado!");
    }

    queryClient.invalidateQueries({ queryKey: ["products"] });
    resetForm();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Tem certeza que deseja excluir?")) return;
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Produto excluído!");
    queryClient.invalidateQueries({ queryKey: ["products"] });
  };

  if (isLoading) return <p className="text-muted-foreground">Carregando...</p>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="font-display text-xl font-bold uppercase">Produtos ({products?.length})</h2>
        <button onClick={() => { resetForm(); setShowForm(true); }} className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded text-sm font-semibold hover:opacity-90">
          <Plus className="w-4 h-4" /> Novo Produto
        </button>
      </div>

      {showForm && (
        <div className="border border-border rounded p-6 mb-8 space-y-4">
          <h3 className="font-display text-lg font-bold">{editId ? "Editar" : "Novo"} Produto</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nome" className="bg-secondary text-foreground px-4 py-2 rounded text-sm outline-none focus:ring-1 focus:ring-primary" />
            <input value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} placeholder="Marca" className="bg-secondary text-foreground px-4 py-2 rounded text-sm outline-none focus:ring-1 focus:ring-primary" />
            <input value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="Preço" type="number" step="0.01" className="bg-secondary text-foreground px-4 py-2 rounded text-sm outline-none focus:ring-1 focus:ring-primary" />
            <input value={form.original_price} onChange={(e) => setForm({ ...form, original_price: e.target.value })} placeholder="Preço original (opcional)" type="number" step="0.01" className="bg-secondary text-foreground px-4 py-2 rounded text-sm outline-none focus:ring-1 focus:ring-primary" />
            <input value={form.stock_quantity} onChange={(e) => setForm({ ...form, stock_quantity: e.target.value })} placeholder="Estoque" type="number" className="bg-secondary text-foreground px-4 py-2 rounded text-sm outline-none focus:ring-1 focus:ring-primary" />
            <input value={form.color_options} onChange={(e) => setForm({ ...form, color_options: e.target.value })} placeholder="Cores (Preto, Branco)" className="bg-secondary text-foreground px-4 py-2 rounded text-sm outline-none focus:ring-1 focus:ring-primary" />
          </div>

          {/* Cascading category dropdowns */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-xs text-muted-foreground uppercase tracking-wider block mb-1">Categoria</label>
              <select value={form.category} onChange={(e) => handleCategoryChange(e.target.value)} className="w-full bg-secondary text-foreground px-4 py-2 rounded text-sm outline-none focus:ring-1 focus:ring-primary">
                {adminCategories.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            {availableSubcats.length > 0 && (
              <div>
                <label className="text-xs text-muted-foreground uppercase tracking-wider block mb-1">Subcategoria</label>
                <select value={form.subcategory} onChange={(e) => handleSubcategoryChange(e.target.value)} className="w-full bg-secondary text-foreground px-4 py-2 rounded text-sm outline-none focus:ring-1 focus:ring-primary">
                  <option value="">Selecione...</option>
                  {availableSubcats.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            )}

            {availableItemTypes.length > 0 && (
              <div>
                <label className="text-xs text-muted-foreground uppercase tracking-wider block mb-1">Tipo / Estilo</label>
                <select value={form.item_type} onChange={(e) => setForm({ ...form, item_type: e.target.value })} className="w-full bg-secondary text-foreground px-4 py-2 rounded text-sm outline-none focus:ring-1 focus:ring-primary">
                  <option value="">Selecione...</option>
                  {availableItemTypes.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
            )}
          </div>

          {/* Dynamic Variation Field */}
          <div className="bg-secondary/50 border border-border rounded p-4">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-xs font-display uppercase tracking-wider text-muted-foreground">
                {currentVariation?.label || "Variações"} — {form.category}
              </h4>
              <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
                <input type="checkbox" checked={useCustomVariations} onChange={(e) => setUseCustomVariations(e.target.checked)} className="accent-primary" />
                Personalizar
              </label>
            </div>
            {!useCustomVariations && currentVariation ? (
              <div className="flex flex-wrap gap-2">
                {currentVariation.options.map((opt) => {
                  const selected = form.size_options.split(",").map(s => s.trim()).includes(opt);
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        const current = form.size_options.split(",").map(s => s.trim()).filter(Boolean);
                        const updated = selected ? current.filter(s => s !== opt) : [...current, opt];
                        setForm({ ...form, size_options: updated.join(", ") });
                      }}
                      className={`px-3 py-1.5 rounded border text-xs font-semibold transition-colors ${
                        selected ? "bg-primary text-primary-foreground border-primary" : "border-border text-foreground hover:border-primary"
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            ) : (
              <input
                value={form.size_options}
                onChange={(e) => setForm({ ...form, size_options: e.target.value })}
                placeholder="Valores separados por vírgula"
                className="w-full bg-secondary text-foreground px-4 py-2 rounded text-sm outline-none focus:ring-1 focus:ring-primary"
              />
            )}
          </div>

          <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Descrição" rows={3} className="w-full bg-secondary text-foreground px-4 py-2 rounded text-sm outline-none focus:ring-1 focus:ring-primary" />

          <div className="flex items-center gap-6">
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.is_featured} onChange={(e) => setForm({ ...form, is_featured: e.target.checked })} className="accent-primary" /> Destaque</label>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.is_new_arrival} onChange={(e) => setForm({ ...form, is_new_arrival: e.target.checked })} className="accent-primary" /> Lançamento</label>
          </div>

          {/* Multi-image upload */}
          <div>
            <label className="text-xs text-muted-foreground uppercase tracking-wider block mb-2">Imagens do Produto (múltiplas)</label>
            <label className="inline-flex items-center gap-2 cursor-pointer bg-secondary hover:bg-surface-hover text-foreground px-4 py-2 rounded text-sm transition-colors">
              <Upload className="w-4 h-4" />
              {imageFiles.length > 0 ? `${imageFiles.length} arquivo(s) selecionado(s)` : "Selecionar imagens"}
              <input type="file" accept="image/*" multiple onChange={(e) => setImageFiles(Array.from(e.target.files || []))} className="hidden" />
            </label>
            {imageFiles.length > 0 && (
              <div className="flex gap-2 mt-2">
                {imageFiles.map((f, i) => (
                  <div key={i} className="w-16 h-16 rounded bg-secondary overflow-hidden">
                    <img src={URL.createObjectURL(f)} alt="" className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <button onClick={handleSave} className="bg-primary text-primary-foreground px-6 py-2 rounded text-sm font-semibold hover:opacity-90">Salvar</button>
            <button onClick={resetForm} className="text-sm text-muted-foreground hover:text-foreground">Cancelar</button>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left">
              <th className="py-3 text-muted-foreground font-normal">Produto</th>
              <th className="py-3 text-muted-foreground font-normal">Categoria</th>
              <th className="py-3 text-muted-foreground font-normal">Preço</th>
              <th className="py-3 text-muted-foreground font-normal">Estoque</th>
              <th className="py-3 text-muted-foreground font-normal">Status</th>
              <th className="py-3 text-muted-foreground font-normal">Ações</th>
            </tr>
          </thead>
          <tbody>
            {products?.map((p) => (
              <tr key={p.id} className="border-b border-border">
                <td className="py-3">
                  <div className="flex items-center gap-3">
                    {p.image_urls?.[0] && <img src={p.image_urls[0]} alt="" className="w-10 h-10 object-cover rounded" />}
                    <span className="font-medium">{p.name}</span>
                  </div>
                </td>
                <td className="py-3">
                  <span className="text-muted-foreground">{p.category}</span>
                  {p.subcategory && <span className="text-muted-foreground"> / {p.subcategory}</span>}
                  {(p as any).item_type && <span className="text-muted-foreground"> / {(p as any).item_type}</span>}
                </td>
                <td className="py-3">{formatPrice(p.price)}</td>
                <td className="py-3">
                  <span className={`inline-flex items-center gap-1 ${p.stock_quantity < 5 ? "text-destructive" : ""}`}>
                    {p.stock_quantity < 5 && <AlertTriangle className="w-3 h-3" />}
                    {p.stock_quantity}
                  </span>
                </td>
                <td className="py-3">
                  <div className="flex gap-1">
                    {p.is_featured && <span className="text-[10px] bg-primary/20 text-primary px-2 py-0.5 rounded">Destaque</span>}
                    {p.is_new_arrival && <span className="text-[10px] bg-blue-900/50 text-blue-400 px-2 py-0.5 rounded">Novo</span>}
                  </div>
                </td>
                <td className="py-3">
                  <div className="flex gap-2">
                    <button onClick={() => startEdit(p)} className="text-muted-foreground hover:text-primary"><Pencil className="w-4 h-4" /></button>
                    <button onClick={() => handleDelete(p.id)} className="text-muted-foreground hover:text-destructive"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
