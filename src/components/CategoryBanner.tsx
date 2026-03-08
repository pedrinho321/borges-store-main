import { useActiveBanners } from "@/hooks/useBanners";
import { Link } from "react-router-dom";

interface CategoryBannerProps {
  category: string;
}

export default function CategoryBanner({ category }: CategoryBannerProps) {
  const { data: banners } = useActiveBanners(`category_${category}`);

  if (!banners || banners.length === 0) return null;

  const banner = banners[0];

  return (
    <div className="mb-8 relative rounded-lg overflow-hidden">
      <img src={banner.image_url} alt={banner.title || ""} className="w-full h-36 md:h-48 object-cover" />
      <div className="absolute inset-0 bg-background/50 flex flex-col items-center justify-center text-center p-4">
        {banner.title && <h3 className="font-display text-xl md:text-3xl font-bold uppercase mb-2">{banner.title}</h3>}
        {banner.subtitle && <p className="text-sm text-muted-foreground mb-3">{banner.subtitle}</p>}
        {banner.cta_text && (
          <Link to={banner.cta_href || "/catalogo"} className="bg-primary text-primary-foreground font-display uppercase tracking-wider px-6 py-2 text-xs font-semibold hover:opacity-90 transition-opacity rounded">
            {banner.cta_text}
          </Link>
        )}
      </div>
    </div>
  );
}
