"use client";

import Link from "next/link";
import { Product } from "@/types";
import { useCart } from "@/providers/CartProvider";
import { usePricing } from "@/providers/PricingProvider";
import { siteConfig } from "@/config/site";
import { cleanProductName } from "@/lib/cleanUtils";
import { saveCatalogScroll } from "@/lib/catalogState";
import { MessageCircle, ShoppingCart } from "lucide-react";

export function ProductCard({ product }: { product: Product }) {
  const { addToCart } = useCart();
  const { calculatePrice } = usePricing();

  const handleProductClick = () => {
    if (typeof window !== "undefined") {
      saveCatalogScroll(window.scrollY);
    }
  };

  const productName = cleanProductName(product.name);
  const currentBrl = calculatePrice(product.price, product.category, product.fixedBrlPrice);
  const previousBrl = calculatePrice(product.previousPrice, product.category);

  const productRef = product.sku || product.id;
  const zapMessage = `Olá, tenho interesse no produto *${productName}* (Ref: ${productRef}).\n${currentBrl ? `Preço: ${currentBrl.formatted}` : `Qual o valor?`}`;
  const zapUrl = `https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(zapMessage)}`;
  const handleAddToCart = () => {
    addToCart({ ...product, price: currentBrl ? currentBrl.formatted : product.price });
  };

  // Cálculo de Porcentagem de Desconto
  let discountPercentage = 0;
  if (currentBrl && previousBrl && currentBrl.amount < previousBrl.amount) {
    discountPercentage = Math.round(((previousBrl.amount - currentBrl.amount) / previousBrl.amount) * 100);
  }

  return (
    <article className="@container group flex flex-col h-full">
      <Link
        href={`/produto/${product.id}`}
        onClick={handleProductClick}
        className="relative h-48 md:h-56 bg-white rounded flex items-center justify-center p-5 overflow-hidden cursor-pointer"
      >
        <div className="absolute top-2.5 left-2.5 z-10 flex flex-col items-start gap-1">
          {product.changeType === "new" && (
            <span className="flex items-center gap-1.5 text-[11px] font-semibold px-2 py-0.5 rounded-sm bg-background text-foreground">
              <span className="w-1.5 h-1.5 rounded-full bg-accent" />
              Novo
            </span>
          )}
          {product.changeType === "restock" && (
            <span className="flex items-center gap-1.5 text-[11px] font-semibold px-2 py-0.5 rounded-sm bg-background text-foreground">
              <span className="w-1.5 h-1.5 rounded-full bg-khaki" />
              Restock
            </span>
          )}
          {discountPercentage > 0 && (
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-sm bg-destructive text-destructive-foreground">
              -{discountPercentage}%
            </span>
          )}
        </div>

        {product.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.image}
            alt={productName}
            className="object-contain max-h-full max-w-full transition-transform duration-300 group-hover:scale-[1.04]"
            loading="lazy"
          />
        ) : (
          <div className="text-neutral-400 font-mono text-xs tracking-widest">SEM IMAGEM</div>
        )}
      </Link>

      <div className="pt-4 flex-1 flex flex-col gap-1">
        <h3 className="text-sm font-normal leading-snug line-clamp-2 text-foreground/80">
          <Link
            href={`/produto/${product.id}`}
            onClick={handleProductClick}
            className="hover:text-foreground transition-colors cursor-pointer"
          >
            {productName}
          </Link>
        </h3>
        <span className="text-[11px] text-muted-foreground font-mono">REF. {product.sku || product.id} · {product.categoryLabel || product.category}</span>
      </div>

      <div className="pt-3 flex flex-col gap-3.5">
        <div className="flex items-baseline gap-2 flex-wrap">
          {currentBrl ? (
            <span className="text-xl font-semibold tracking-tight tabular-nums">{currentBrl.formatted}</span>
          ) : (
            <span className="text-muted-foreground text-sm">Sob Consulta</span>
          )}
          {previousBrl && currentBrl && previousBrl.amount > currentBrl.amount && (
            <span className="text-[13px] text-muted-foreground line-through tabular-nums">
              {previousBrl.formatted}
            </span>
          )}
        </div>

        <div className="flex flex-col @[15rem]:flex-row w-full gap-2">
          <button
            type="button"
            onClick={handleAddToCart}
            className="flex-1 bg-accent text-accent-foreground text-[13px] font-medium px-3 py-2.5 rounded-sm leading-tight transition-opacity hover:opacity-90"
          >
            Pedir via WhatsApp
          </button>

          <button
            type="button"
            onClick={handleAddToCart}
            className="whitespace-nowrap text-foreground/80 text-[13px] font-medium px-3 py-2.5 rounded-sm border border-border leading-tight transition-colors hover:border-khaki hover:text-khaki"
          >
            + Carrinho
          </button>
        </div>
      </div>
    </article>
  );
}
