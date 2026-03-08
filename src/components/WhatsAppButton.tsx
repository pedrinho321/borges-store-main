import { MessageCircle } from "lucide-react";
import { useStore } from "@/contexts/StoreContext";

export default function WhatsAppButton() {
  const { settings } = useStore();
  const message = encodeURIComponent(
    `Olá! Gostaria de saber mais sobre os produtos da ${settings.store_name}.`
  );
  const url = `https://wa.me/${settings.whatsapp_number}?text=${message}`;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-[hsl(142,70%,45%)] hover:bg-[hsl(142,70%,40%)] text-foreground rounded-full flex items-center justify-center shadow-lg transition-transform hover:scale-110"
      aria-label="WhatsApp"
    >
      <MessageCircle className="w-6 h-6" />
    </a>
  );
}
