import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Eye, EyeOff } from "lucide-react";

const bannerLocations = [
  { id: "home_hero", label: "Home — Hero Principal" },
  { id: "home_mid", label: "Home — Banner Central" },
  { id: "category_roupas", label: "Categoria — Roupas" },
  { id: "category_tenis", label: "Categoria — Tênis" },
  { id: "category_chinelos", label: "Categoria — Chinelos" },
  { id: "category_bones", label: "Categoria — Bonés" },
  { id: "category_relogios", label: "Categoria — Relógios" },
  { id: "category_acessorios", label: "Categoria — Acessórios" },
];

export default function AdminBannersPage() {
  const queryClient = useQueryClient();
  const { data: banners, isLoading } = useQuery({
    queryKey: ["admin-banners"],
    queryFn: async () => {
      const { data, error } = await supabase.from("banners").select("*").order("sort_order");
      if (error) throw error;
      return data;
    },
  });

  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({ title: "", subtitle: "", cta_text: "", cta_href: "", is_active: true, start_date: "", end_date: "", sort_order: "0", location: "home_hero" });
  const [imageFile, setImageFile] = useState<File | null>(null);

  const resetForm = () => {
    setForm({ title: "", subtitle: "", cta_text: "", cta_href: "", is_active: true, start_date: "", end_date: "", sort_order: "0", location: "home_hero" });
    setImageFile(null);
    setEditId(null);
    setShowForm(false);
  };

  const startEdit = (b: any) => {
    setForm({
      title: b.title || "", subtitle: b.subtitle || "", cta_text: b.cta_text || "",
      cta_href: b.cta_href || "", is_active: b.is_active, start_date: b.start_date?.split("T")[0] || "",
      end_date: b.end_date?.split("T")[0] || "", sort_order: String(b.sort_order),
      location: b.location || "home_hero",
    });
    setEditId(b.id);
    setShowForm(true);
  };

  const handleSave = async () => {
    let image_url = "";

    if (imageFile) {
      const ext = imageFile.name.split(".").pop();
      const path = `${Date.now()}.${ext}`;
      const { error: uploadErr } = await supabase.storage.from("banners-images").upload(path, imageFile);
      if (uploadErr) return toast.error("Erro no upload");
      const { data: { publicUrl } } = supabase.storage.from("banners-images").getPublicUrl(path);
      image_url = publicUrl;
    }

    const payload: any = {
      title: form.title || null, subtitle: form.subtitle || null, cta_text: form.cta_text || null,
      cta_href: form.cta_href || null, is_active: form.is_active, sort_order: parseInt(form.sort_order) || 0,
      start_date: form.start_date || null, end_date: form.end_date || null,
      location: form.location,
    };
    if (image_url) payload.image_url = image_url;

    if (editId) {
      const { error } = await supabase.from("banners").update(payload).eq("id", editId);
      if (error) return toast.error(error.message);
      toast.success("Banner atualizado!");
    } else {
      if (!image_url) return toast.error("Selecione uma imagem");
      payload.image_url = image_url;
      const { error } = await supabase.from("banners").insert(payload);
      if (error) return toast.error(error.message);
      toast.success("Banner criado!");
    }

    queryClient.invalidateQueries({ queryKey: ["admin-banners"] });
    queryClient.invalidateQueries({ queryKey: ["banners"] });
    resetForm();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Excluir banner?")) return;
    const { error } = await supabase.from("banners").delete().eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Excluído!");
    queryClient.invalidateQueries({ queryKey: ["admin-banners"] });
  };

  const toggleActive = async (id: string, active: boolean) => {
    await supabase.from("banners").update({ is_active: !active }).eq("id", id);
    queryClient.invalidateQueries({ queryKey: ["admin-banners"] });
    queryClient.invalidateQueries({ queryKey: ["banners"] });
  };

  const getLocationLabel = (loc: string) => bannerLocations.find(l => l.id === loc)?.label || loc;

  if (isLoading) return <p className="text-muted-foreground">Carregando...</p>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="font-display text-xl font-bold uppercase">Banners ({banners?.length})</h2>
        <button onClick={() => { resetForm(); setShowForm(true); }} className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded text-sm font-semibold hover:opacity-90">
          <Plus className="w-4 h-4" /> Novo Banner
        </button>
      </div>

      {showForm && (
        <div className="border border-border rounded p-6 mb-8 space-y-4">
          <h3 className="font-display text-lg font-bold">{editId ? "Editar" : "Novo"} Banner</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Título" className="bg-secondary text-foreground px-4 py-2 rounded text-sm outline-none focus:ring-1 focus:ring-primary" />
            <input value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} placeholder="Subtítulo" className="bg-secondary text-foreground px-4 py-2 rounded text-sm outline-none focus:ring-1 focus:ring-primary" />
            <input value={form.cta_text} onChange={(e) => setForm({ ...form, cta_text: e.target.value })} placeholder="Texto do botão" className="bg-secondary text-foreground px-4 py-2 rounded text-sm outline-none focus:ring-1 focus:ring-primary" />
            <input value={form.cta_href} onChange={(e) => setForm({ ...form, cta_href: e.target.value })} placeholder="Link do botão" className="bg-secondary text-foreground px-4 py-2 rounded text-sm outline-none focus:ring-1 focus:ring-primary" />
            <select value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="bg-secondary text-foreground px-4 py-2 rounded text-sm outline-none focus:ring-1 focus:ring-primary">
              {bannerLocations.map((loc) => <option key={loc.id} value={loc.id}>{loc.label}</option>)}
            </select>
            <input value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: e.target.value })} placeholder="Ordem" type="number" className="bg-secondary text-foreground px-4 py-2 rounded text-sm outline-none focus:ring-1 focus:ring-primary" />
            <input type="date" value={form.start_date} onChange={(e) => setForm({ ...form, start_date: e.target.value })} className="bg-secondary text-foreground px-4 py-2 rounded text-sm outline-none focus:ring-1 focus:ring-primary" />
            <input type="date" value={form.end_date} onChange={(e) => setForm({ ...form, end_date: e.target.value })} className="bg-secondary text-foreground px-4 py-2 rounded text-sm outline-none focus:ring-1 focus:ring-primary" />
          </div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} className="accent-primary" /> Ativo</label>
          <div>
            <label className="text-xs text-muted-foreground uppercase tracking-wider block mb-1">Imagem</label>
            <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] || null)} className="text-sm text-foreground" />
          </div>
          <div className="flex gap-3">
            <button onClick={handleSave} className="bg-primary text-primary-foreground px-6 py-2 rounded text-sm font-semibold hover:opacity-90">Salvar</button>
            <button onClick={resetForm} className="text-sm text-muted-foreground hover:text-foreground">Cancelar</button>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {banners?.map((b) => (
          <div key={b.id} className="border border-border rounded p-4 flex items-center gap-4">
            <img src={b.image_url} alt="" className="w-24 h-14 object-cover rounded" />
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm truncate">{b.title || "Sem título"}</p>
              <p className="text-xs text-muted-foreground">{b.subtitle}</p>
              <span className="text-[10px] bg-secondary text-muted-foreground px-2 py-0.5 rounded mt-1 inline-block">
                {getLocationLabel((b as any).location)}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => toggleActive(b.id, b.is_active)} className={b.is_active ? "text-green-400" : "text-muted-foreground"}>
                {b.is_active ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
              </button>
              <button onClick={() => startEdit(b)} className="text-muted-foreground hover:text-primary"><Pencil className="w-4 h-4" /></button>
              <button onClick={() => handleDelete(b.id)} className="text-muted-foreground hover:text-destructive"><Trash2 className="w-4 h-4" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
