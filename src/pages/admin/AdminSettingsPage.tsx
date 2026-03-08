import { useState, useEffect } from "react";
import { useStore } from "@/contexts/StoreContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Upload, Loader2, Trash2, Check, X } from "lucide-react"; // <-- Adicionei Check e X aqui

export default function AdminSettingsPage() {
  const { settings, refetch } = useStore();
  const [form, setForm] = useState({
    store_name: "",
    primary_color: "#f5a506",
    whatsapp_number: "",
    contact_email: "",
    instagram_url: "",
    cnpj_or_cpf: "",
  });
  
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [faviconPreview, setFaviconPreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [savingName, setSavingName] = useState(false); // <-- Novo estado pro botão do nome
  const [uploading, setUploading] = useState(false);
  const [uploadingFavicon, setUploadingFavicon] = useState(false);

  useEffect(() => {
    setForm({
      store_name: settings.store_name,
      primary_color: settings.primary_color,
      whatsapp_number: settings.whatsapp_number,
      contact_email: settings.contact_email,
      instagram_url: settings.instagram_url || "",
      cnpj_or_cpf: settings.cnpj_or_cpf || "",
    });
    setLogoPreview(settings.logo_url);
    setFaviconPreview(settings.favicon_url);
  }, [settings]);

  // --- NOVA FUNÇÃO: Salvar apenas o nome ---
  const handleSaveName = async () => {
    setSavingName(true);
    const { error } = await supabase
      .from("store_settings")
      .update({ store_name: form.store_name })
      .eq("id", settings.id);

    if (error) {
      toast.error("Erro ao salvar o nome da loja");
    } else {
      toast.success("Nome da loja atualizado!");
      refetch(); // Atualiza a tela
    }
    setSavingName(false);
  };

  // --- NOVA FUNÇÃO: Cancelar edição do nome ---
  const handleCancelName = () => {
    // Volta o texto para o nome original que veio do banco
    setForm({ ...form, store_name: settings.store_name });
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const ext = file.name.split(".").pop();
    const path = `logo-${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from("banners-images").upload(path, file, { upsert: true });
    if (error) {
      toast.error("Erro ao enviar logo");
      setUploading(false);
      return;
    }
    const { data: urlData } = supabase.storage.from("banners-images").getPublicUrl(path);
    const logo_url = urlData.publicUrl;

    const { error: updateErr } = await supabase
      .from("store_settings")
      .update({ logo_url })
      .eq("id", settings.id);
    if (updateErr) toast.error("Erro ao salvar logo");
    else {
      setLogoPreview(logo_url);
      toast.success("Logo atualizada!");
      refetch();
    }
    setUploading(false);
  };

  const handleSave = async () => {
    setSaving(true);
    const { error } = await supabase
      .from("store_settings")
      .update({
        store_name: form.store_name,
        primary_color: form.primary_color,
        whatsapp_number: form.whatsapp_number,
        contact_email: form.contact_email,
        instagram_url: form.instagram_url || null,
        cnpj_or_cpf: form.cnpj_or_cpf || null,
      })
      .eq("id", settings.id);

    if (error) toast.error("Erro ao salvar configurações");
    else {
      toast.success("Configurações salvas! Recarregue a página para ver as cores.");
      refetch();
    }
    setSaving(false);
  };

  const handleRemoveLogo = async () => {
    setSaving(true);
    const { error } = await supabase
      .from("store_settings")
      .update({ logo_url: null })
      .eq("id", settings.id);
    if (error) toast.error("Erro ao remover logo");
    else {
      setLogoPreview(null);
      toast.success("Logo removida!");
      refetch();
    }
    setSaving(false);
  };

  const handleFaviconUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingFavicon(true);
    const ext = file.name.split(".").pop();
    const path = `favicon-${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from("banners-images").upload(path, file, { upsert: true });
    if (error) {
      toast.error("Erro ao enviar favicon");
      setUploadingFavicon(false);
      return;
    }
    const { data: urlData } = supabase.storage.from("banners-images").getPublicUrl(path);
    const favicon_url = urlData.publicUrl;
    const { error: updateErr } = await supabase
      .from("store_settings")
      .update({ favicon_url } as any)
      .eq("id", settings.id);
    if (updateErr) toast.error("Erro ao salvar favicon");
    else {
      setFaviconPreview(favicon_url);
      toast.success("Favicon atualizado!");
      refetch();
    }
    setUploadingFavicon(false);
  };

  const handleRemoveFavicon = async () => {
    setSaving(true);
    const { error } = await supabase
      .from("store_settings")
      .update({ favicon_url: null } as any)
      .eq("id", settings.id);
    if (error) toast.error("Erro ao remover favicon");
    else {
      setFaviconPreview(null);
      toast.success("Favicon removido!");
      refetch();
    }
    setSaving(false);
  };

  return (
    <div className="max-w-2xl space-y-8">
      <h2 className="font-display text-xl font-bold uppercase tracking-wider">Configurações da Loja</h2>

      {/* Marca: Logo + Nome */}
      <div className="space-y-4 rounded-lg border border-border bg-card p-5">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Identidade da Marca</h3>

        {/* Logo */}
        <div className="space-y-3">
          <Label>Logo da Loja</Label>
          <div className="flex items-center gap-3 flex-wrap">
            {logoPreview && <img src={logoPreview} alt="Logo" className="h-16 w-auto object-contain rounded bg-muted p-2" />}
            <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 bg-secondary text-secondary-foreground rounded text-sm hover:bg-muted transition-colors">
              {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
              {uploading ? "Enviando..." : "Upload Logo"}
              <input type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} disabled={uploading} />
            </label>
            {logoPreview && (
              <Button variant="destructive" size="sm" onClick={handleRemoveLogo} disabled={saving}>
                <Trash2 className="w-4 h-4 mr-1" /> Remover
              </Button>
            )}
          </div>
          {!logoPreview && <p className="text-xs text-muted-foreground">Sem logo? O nome da loja será exibido no cabeçalho.</p>}
        </div>

        {/* --- NOME DA LOJA (COM OS BOTÕES NOVOS) --- */}
        <div className="space-y-2">
          <Label>Nome da Loja</Label>
          <div className="flex items-center gap-2">
            <Input 
              value={form.store_name} 
              onChange={(e) => setForm({ ...form, store_name: e.target.value })} 
            />
            
            {/* O TRUQUE MÁGICO: Os botões só aparecem se você mudar o texto! */}
            {form.store_name !== settings.store_name && (
              <>
                <Button 
                  size="icon" 
                  onClick={handleSaveName} 
                  disabled={savingName}
                  className="bg-green-600 hover:bg-green-700 text-white shrink-0"
                  title="Salvar Nome"
                >
                  {savingName ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                </Button>
                
                <Button 
                  size="icon" 
                  variant="destructive" 
                  onClick={handleCancelName} 
                  disabled={savingName}
                  className="shrink-0"
                  title="Cancelar"
                >
                  <X className="w-4 h-4" />
                </Button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Favicon */}
      <div className="space-y-3 rounded-lg border border-border bg-card p-5">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Favicon (Ícone do Navegador)</h3>
        <div className="flex items-center gap-3 flex-wrap">
          {faviconPreview && <img src={faviconPreview} alt="Favicon" className="h-10 w-10 object-contain rounded bg-muted p-1" />}
          <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 bg-secondary text-secondary-foreground rounded text-sm hover:bg-muted transition-colors">
            {uploadingFavicon ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
            {uploadingFavicon ? "Enviando..." : "Upload Favicon"}
            <input type="file" accept="image/png,image/x-icon,image/svg+xml" className="hidden" onChange={handleFaviconUpload} disabled={uploadingFavicon} />
          </label>
          {faviconPreview && (
            <Button variant="destructive" size="sm" onClick={handleRemoveFavicon} disabled={saving}>
              <Trash2 className="w-4 h-4 mr-1" /> Remover
            </Button>
          )}
        </div>
        <p className="text-xs text-muted-foreground">Recomendado: imagem quadrada PNG ou ICO (32×32 ou 64×64 px).</p>
      </div>

      {/* Primary Color */}
      <div className="space-y-2">
        <Label>Cor Principal</Label>
        <div className="flex items-center gap-3">
          <input type="color" value={form.primary_color} onChange={(e) => setForm({ ...form, primary_color: e.target.value })} className="w-12 h-10 rounded cursor-pointer border border-border" />
          <Input value={form.primary_color} onChange={(e) => setForm({ ...form, primary_color: e.target.value })} className="w-32" />
          <div className="w-10 h-10 rounded" style={{ backgroundColor: form.primary_color }} />
        </div>
      </div>

      {/* WhatsApp */}
      <div className="space-y-2">
        <Label>WhatsApp (com código do país)</Label>
        <Input value={form.whatsapp_number} onChange={(e) => setForm({ ...form, whatsapp_number: e.target.value })} placeholder="5511999999999" />
      </div>

      {/* Email */}
      <div className="space-y-2">
        <Label>E-mail de Contato</Label>
        <Input value={form.contact_email} onChange={(e) => setForm({ ...form, contact_email: e.target.value })} type="email" />
      </div>

      {/* Instagram */}
      <div className="space-y-2">
        <Label>Instagram URL</Label>
        <Input value={form.instagram_url} onChange={(e) => setForm({ ...form, instagram_url: e.target.value })} placeholder="https://instagram.com/sualoja" />
      </div>

      {/* CNPJ */}
      <div className="space-y-2">
        <Label>CNPJ / CPF</Label>
        <Input value={form.cnpj_or_cpf} onChange={(e) => setForm({ ...form, cnpj_or_cpf: e.target.value })} placeholder="00.000.000/0001-00" />
      </div>

      <Button onClick={handleSave} disabled={saving} className="w-full">
        {saving ? "Salvando..." : "Salvar Configurações"}
      </Button>
    </div>
  );
}