import { useEffect, useState } from "react";
import { ProductCard, type PublicProduct } from "@/components/site/product-card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";

const AUTOPLAY_DELAY = 4500;

export function ProductCarousel({ products }: { products: PublicProduct[] }) {
  const [api, setApi] = useState<CarouselApi>();
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!api || products.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = window.setInterval(() => {
      if (!paused && document.visibilityState === "visible") api.scrollNext();
    }, AUTOPLAY_DELAY);

    return () => window.clearInterval(timer);
  }, [api, paused, products.length]);

  if (products.length === 0) return null;

  return (
    <Carousel
      setApi={setApi}
      opts={{ align: "start", loop: products.length > 1 }}
      className="w-full"
      aria-label="Más productos de la tienda"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Seguí explorando</p>
          <h3 className="mt-2 text-2xl font-bold">Más productos para vos</h3>
        </div>
        <div className="flex shrink-0 gap-2">
          <CarouselPrevious
            variant="surface"
            className="static h-10 w-10 translate-y-0"
            aria-label="Ver productos anteriores"
          />
          <CarouselNext
            variant="surface"
            className="static h-10 w-10 translate-y-0"
            aria-label="Ver más productos"
          />
        </div>
      </div>
      <CarouselContent className="pb-2">
        {products.map((product) => (
          <CarouselItem key={product.id} className="basis-[82%] sm:basis-1/2 lg:basis-1/4">
            <ProductCard product={product} />
          </CarouselItem>
        ))}
      </CarouselContent>
    </Carousel>
  );
}
