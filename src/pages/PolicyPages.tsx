import { Link } from "react-router-dom";
import { useStore } from "@/contexts/StoreContext";

type Section = { heading: string; body: string };

function PolicyPage({ title, sections }: { title: string; sections: Section[] }) {
  const { settings } = useStore();
  return (
    <div className="container py-12 max-w-3xl">
      <Link to="/" className="text-sm text-muted-foreground hover:text-foreground mb-6 inline-block">
        ← Voltar
      </Link>
      <h1 className="font-display text-3xl font-bold uppercase tracking-wider mb-8">{title}</h1>
      <div className="prose prose-invert prose-sm max-w-none text-muted-foreground leading-relaxed space-y-6">
        {sections.map((s, i) => (
          <div key={i}>
            <h2 className="font-display text-lg font-semibold text-foreground mb-2">{s.heading}</h2>
            <p className="whitespace-pre-line">{s.body}</p>
          </div>
        ))}
        <p className="text-xs mt-8 border-t border-border pt-4">Para dúvidas, entre em contato pelo e-mail {settings.contact_email} ou pelo WhatsApp {settings.whatsapp_number ? `(${settings.whatsapp_number.slice(2, 4)}) ${settings.whatsapp_number.slice(4, 9)}-${settings.whatsapp_number.slice(9)}` : ""}.</p>
      </div>
    </div>
  );
}

export function TrocasPage() {
  const { settings } = useStore();
  return (
    <PolicyPage
      title="Trocas e Devoluções"
      sections={[
        { heading: "1. Direito de Arrependimento (Devolução)", body: "Você tem o prazo de até 7 (sete) dias corridos, contados a partir da data de recebimento do pedido, para desistir da compra. O produto deve ser devolvido na embalagem original, sem indícios de uso, lavagem ou modificação, e com todas as etiquetas fixadas. Produtos selados (como perfumes) não podem ter o lacre violado." },
        { heading: "2. Troca por Tamanho ou Cor", body: "Caso a peça não sirva ou você prefira outra cor, realizamos a troca em até 30 (trinta) dias corridos após o recebimento. A primeira troca tem o frete de devolução (logística reversa) por nossa conta. O produto deverá seguir as mesmas regras de conservação do item de devolução." },
        { heading: "3. Produtos com Defeito", body: `Todos os nossos produtos passam por um rigoroso controle de qualidade. Se ainda assim você receber uma peça com defeito de fabricação, o prazo para solicitação de troca é de até 90 (noventa) dias corridos para bens duráveis (roupas, tênis, relógios) e 30 (trinta) dias para não duráveis.` },
        { heading: "4. Como Solicitar", body: `Envie um e-mail para ${settings.contact_email} ou entre em contato pelo nosso WhatsApp, informando:\n\n• Número do pedido;\n• CPF do comprador;\n• Motivo da troca/devolução (com fotos anexadas, em caso de defeito).` },
        { heading: "5. Reembolsos e Estornos", body: "Após o recebimento e aprovação do item em nosso centro de distribuição, o estorno será processado:\n\n• Cartão de Crédito: O crédito pode constar em até duas faturas subsequentes.\n• PIX ou Boleto: O valor será transferido para a conta bancária do titular da compra em até 5 dias úteis." },
      ]}
    />
  );
}

export function PrivacidadePage() {
  const { settings } = useStore();
  return (
    <PolicyPage
      title="Política de Privacidade"
      sections={[
        { heading: "1. Coleta de Dados", body: "Coletamos apenas as informações necessárias para processar seus pedidos, emitir notas fiscais e melhorar sua experiência de compra. Isso inclui: Nome completo, CPF, E-mail, Telefone e Endereço de entrega." },
        { heading: "2. Segurança dos Pagamentos", body: "Seus dados de pagamento (como número de cartão de crédito) NÃO são armazenados em nossos servidores. Todo o processo de transação é feito em ambiente criptografado e 100% seguro processado diretamente pelo Mercado Pago." },
        { heading: "3. Uso das Informações", body: "Seus dados são utilizados exclusivamente para:\n\n• Processar e entregar suas compras;\n• Manter você informado sobre o status do seu pedido;\n• Enviar ofertas e novidades (apenas se você se cadastrar em nossa Newsletter, podendo cancelar a qualquer momento)." },
        { heading: "4. Compartilhamento de Dados", body: "Nós não vendemos ou alugamos seus dados pessoais. Eles são compartilhados apenas com parceiros estritamente necessários para a conclusão do serviço, como transportadoras e gateways de pagamento (Mercado Pago)." },
        { heading: "5. Seus Direitos", body: `Você pode, a qualquer momento, solicitar a atualização, correção ou exclusão definitiva dos seus dados pessoais do nosso banco de dados, bastando entrar em contato pelo e-mail ${settings.contact_email}.` },
      ]}
    />
  );
}

export function TermosPage() {
  const { settings } = useStore();
  return (
    <PolicyPage
      title="Termos de Uso"
      sections={[
        { heading: "1. Cadastro e Conta", body: `Para realizar compras, você precisará criar uma conta. Você é responsável por manter a confidencialidade da sua senha e por garantir que os dados fornecidos sejam verdadeiros e atualizados. A ${settings.store_name} não se responsabiliza por entregas falhas devido a endereços cadastrados incorretamente pelo usuário.` },
        { heading: "2. Produtos e Cores", body: "Fazemos o possível para que as fotos exibidas no site mostrem as cores reais dos produtos. No entanto, como os monitores e telas de celulares variam, não podemos garantir que a exibição da cor no seu dispositivo seja 100% precisa." },
        { heading: "3. Preços e Estoque", body: "Os preços e a disponibilidade dos produtos estão sujeitos a alterações sem aviso prévio. A inclusão de um produto no \"Carrinho\" não garante a sua reserva. A compra só é confirmada após a aprovação do pagamento. No caso de compras simultâneas do último item em estoque, a compra aprovada primeiro pelo sistema de pagamento terá a preferência." },
        { heading: "4. Propriedade Intelectual", body: `Todo o conteúdo deste site, incluindo logotipo, textos, imagens, gráficos e design, é propriedade exclusiva da ${settings.store_name}. A reprodução, cópia ou uso não autorizado de qualquer material é estritamente proibida e protegida por leis de direitos autorais.` },
        { heading: "5. Contato", body: `Para dúvidas sobre estes termos, entre em contato através do nosso Atendimento ao Cliente:\n\n• E-mail: ${settings.contact_email}` },
      ]}
    />
  );
}
