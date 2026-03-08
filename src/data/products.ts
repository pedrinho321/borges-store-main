import hoodieOlive from "@/assets/products/hoodie-olive.jpg";
import cargoBlack from "@/assets/products/cargo-black.jpg";
import sneakerNike from "@/assets/products/sneaker-nike.jpg";
import watchSeiko from "@/assets/products/watch-seiko.jpg";
import creamLuxury from "@/assets/products/cream-luxury.jpg";
import chineloPremium from "@/assets/products/chinelo-premium.jpg";
import poloWhite from "@/assets/products/polo-white.jpg";
import sneakerPuma from "@/assets/products/sneaker-puma.jpg";
import tshirtBlack from "@/assets/products/tshirt-black.jpg";
import perfumeDark from "@/assets/products/perfume-dark.jpg";
import joggerBeige from "@/assets/products/jogger-beige.jpg";
import hoodieGray from "@/assets/products/hoodie-gray.jpg";

export type Product = {
  id: string;
  name: string;
  brand: string;
  price: number;
  originalPrice?: number;
  image: string;
  images: string[];
  category: "roupas" | "tenis" | "chinelos" | "acessorios" | "cuidados";
  subcategory: string;
  sizes: string[];
  colors: string[];
  description: string;
  featured: boolean;
  newArrival: boolean;
  rating: number;
  reviewCount: number;
  stock: number;
};

export const products: Product[] = [
  {
    id: "1",
    name: "Moletom Oversized Essential",
    brand: "BORGES",
    price: 289.90,
    originalPrice: 349.90,
    image: hoodieOlive,
    images: [hoodieOlive],
    category: "roupas",
    subcategory: "Moletons",
    sizes: ["P", "M", "G", "GG"],
    colors: ["Oliva", "Preto", "Cinza"],
    description: "Moletom oversized em algodão premium 400g com acabamento peluciado. Corte drop shoulder para silhueta moderna e confortável. Perfeito para o dia a dia urbano.",
    featured: true,
    newArrival: true,
    rating: 4.8,
    reviewCount: 124,
    stock: 23,
  },
  {
    id: "2",
    name: "Calça Cargo Tactical",
    brand: "BORGES",
    price: 259.90,
    image: cargoBlack,
    images: [cargoBlack],
    category: "roupas",
    subcategory: "Calças",
    sizes: ["38", "40", "42", "44", "46"],
    colors: ["Preto", "Verde Militar"],
    description: "Calça cargo com bolsos utilitários e ajuste no tornozelo. Tecido ripstop resistente com stretch para mobilidade. Design tático urbano.",
    featured: true,
    newArrival: false,
    rating: 4.6,
    reviewCount: 89,
    stock: 15,
  },
  {
    id: "3",
    name: "Air Urban Runner",
    brand: "Nike",
    price: 899.90,
    originalPrice: 1099.90,
    image: sneakerNike,
    images: [sneakerNike],
    category: "tenis",
    subcategory: "Lifestyle",
    sizes: ["38", "39", "40", "41", "42", "43", "44"],
    colors: ["Preto/Branco"],
    description: "Tênis com tecnologia Air Max para amortecimento superior. Upper em mesh respirável com detalhes em couro sintético. Solado com câmara de ar visível.",
    featured: true,
    newArrival: true,
    rating: 4.9,
    reviewCount: 256,
    stock: 8,
  },
  {
    id: "4",
    name: "Relógio Seiko Mod Black Gold",
    brand: "Seiko Custom",
    price: 2499.90,
    image: watchSeiko,
    images: [watchSeiko],
    category: "acessorios",
    subcategory: "Relógios",
    sizes: ["Único"],
    colors: ["Preto/Dourado"],
    description: "Relógio Seiko customizado com mostrador preto sunburst e ponteiros dourados. Caixa de aço inoxidável 42mm. Pulseira de couro legítimo. Movimento automático Seiko NH35.",
    featured: true,
    newArrival: false,
    rating: 5.0,
    reviewCount: 47,
    stock: 3,
  },
  {
    id: "5",
    name: "Creme Corporal Noir Intense",
    brand: "BORGES Care",
    price: 189.90,
    image: creamLuxury,
    images: [creamLuxury],
    category: "cuidados",
    subcategory: "Corpo",
    sizes: ["200ml"],
    colors: [],
    description: "Creme corporal de luxo com notas de oud, âmbar e baunilha negra. Fórmula com manteiga de karité e óleo de argan para hidratação profunda por 48h.",
    featured: false,
    newArrival: true,
    rating: 4.7,
    reviewCount: 63,
    stock: 30,
  },
  {
    id: "6",
    name: "Chinelo Premium Couro",
    brand: "BORGES",
    price: 149.90,
    image: chineloPremium,
    images: [chineloPremium],
    category: "chinelos",
    subcategory: "Premium",
    sizes: ["39", "40", "41", "42", "43", "44"],
    colors: ["Marrom", "Preto"],
    description: "Chinelo em couro legítimo com palmilha anatômica e solado antiderrapante. Acabamento premium com costuras reforçadas. Conforto e estilo para qualquer ocasião.",
    featured: false,
    newArrival: false,
    rating: 4.5,
    reviewCount: 98,
    stock: 42,
  },
  {
    id: "7",
    name: "Polo Classic Fit",
    brand: "Lacoste",
    price: 599.90,
    image: poloWhite,
    images: [poloWhite],
    category: "roupas",
    subcategory: "Polos",
    sizes: ["P", "M", "G", "GG"],
    colors: ["Branco", "Preto", "Marinho"],
    description: "Polo clássica em petit piqué de algodão. Corte classic fit com gola e punhos canelados. Crocodilo bordado icônico no peito.",
    featured: true,
    newArrival: false,
    rating: 4.8,
    reviewCount: 312,
    stock: 18,
  },
  {
    id: "8",
    name: "RS-X Street",
    brand: "Puma",
    price: 699.90,
    originalPrice: 849.90,
    image: sneakerPuma,
    images: [sneakerPuma],
    category: "tenis",
    subcategory: "Chunky",
    sizes: ["38", "39", "40", "41", "42", "43"],
    colors: ["Cinza/Branco"],
    description: "Tênis chunky inspirado no design dos anos 80. Entressola em EVA para amortecimento responsivo. Upper em mesh e camurça. Estilo retrô-futurista.",
    featured: false,
    newArrival: true,
    rating: 4.4,
    reviewCount: 145,
    stock: 12,
  },
  {
    id: "9",
    name: "Camiseta Oversized Essential",
    brand: "BORGES",
    price: 129.90,
    image: tshirtBlack,
    images: [tshirtBlack],
    category: "roupas",
    subcategory: "Camisetas",
    sizes: ["P", "M", "G", "GG", "XGG"],
    colors: ["Preto", "Branco", "Cinza"],
    description: "Camiseta oversized em algodão pima 30.1 com gramatura premium. Costura reforçada e etiqueta em tecido. Caimento solto e confortável.",
    featured: false,
    newArrival: false,
    rating: 4.6,
    reviewCount: 478,
    stock: 56,
  },
  {
    id: "10",
    name: "Eau de Parfum Noir Absolu",
    brand: "BORGES Care",
    price: 349.90,
    image: perfumeDark,
    images: [perfumeDark],
    category: "cuidados",
    subcategory: "Perfumaria",
    sizes: ["100ml"],
    colors: [],
    description: "Eau de parfum masculino com notas de topo de bergamota e pimenta preta. Coração de couro e íris. Base de oud, âmbar e musk. Fixação de 12h+.",
    featured: true,
    newArrival: true,
    rating: 4.9,
    reviewCount: 87,
    stock: 20,
  },
  {
    id: "11",
    name: "Jogger Premium Twill",
    brand: "BORGES",
    price: 219.90,
    image: joggerBeige,
    images: [joggerBeige],
    category: "roupas",
    subcategory: "Calças",
    sizes: ["P", "M", "G", "GG"],
    colors: ["Bege", "Preto", "Cinza"],
    description: "Jogger em sarja premium com elastano. Cós elástico com cordão e punhos canelados. Bolsos laterais e traseiro. Peça coringa para looks casuais.",
    featured: false,
    newArrival: true,
    rating: 4.5,
    reviewCount: 203,
    stock: 34,
  },
  {
    id: "12",
    name: "Moletom Oversized Cloud",
    brand: "BORGES",
    price: 299.90,
    image: hoodieGray,
    images: [hoodieGray],
    category: "roupas",
    subcategory: "Moletons",
    sizes: ["P", "M", "G", "GG"],
    colors: ["Cinza Mescla", "Preto", "Off-White"],
    description: "Moletom oversized em algodão felpado 450g. Capuz duplo forrado com cordão. Bolso canguru frontal. O conforto de uma nuvem com atitude urbana.",
    featured: false,
    newArrival: false,
    rating: 4.7,
    reviewCount: 167,
    stock: 27,
  },
];

export const categories = [
  { id: "roupas", label: "Roupas", icon: "👕" },
  { id: "tenis", label: "Tênis", icon: "👟" },
  { id: "chinelos", label: "Chinelos", icon: "🩴" },
  { id: "acessorios", label: "Acessórios", icon: "⌚" },
  { id: "cuidados", label: "Cuidados", icon: "✨" },
] as const;

export const formatPrice = (price: number) =>
  price.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
