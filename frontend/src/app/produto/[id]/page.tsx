"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Product } from "@/types";
import { useCart } from "@/providers/CartProvider";
import { usePricing } from "@/providers/PricingProvider";
import { cleanProductName } from "@/lib/cleanUtils";
import { siteConfig } from "@/config/site";
import { BrandMark } from "@/components/layout/Logo";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  ShoppingCart,
} from "lucide-react";

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const router = useRouter();
  const { id } = use(params);
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  const { addToCart } = useCart();
  const { calculatePrice } = usePricing();

  const handleBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push("/");
    }
  };

  useEffect(() => {
    let active = true;
    setLoading(true);
    setNotFound(false);

    fetch(`/api/products/${encodeURIComponent(id)}`, { cache: "no-store" })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (!active) return;
        if (data?.product) {
          setProduct(data.product);
          setActiveImageIdx(0);
        } else {
          setNotFound(true);
        }
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setNotFound(true);
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="text-sm animate-pulse text-muted-foreground flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-accent" />
          Carregando equipamento…
        </div>
      </div>
    );
  }

  if (notFound || !product) {
    return (
      <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center p-6 gap-5">
        <p className="text-muted-foreground">Equipamento não encontrado no catálogo.</p>
        <button
          type="button"
          onClick={handleBack}
          className="inline-flex items-center gap-2 text-[13px] px-4 py-2 rounded-sm border border-border hover:border-khaki hover:text-khaki transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Voltar para a vitrine
        </button>
      </div>
    );
  }

  const productName = cleanProductName(product.name);
  const currentBrl = calculatePrice(product.price, product.category, product.fixedBrlPrice);
  const previousBrl = calculatePrice(product.previousPrice, product.category);
  const productRef = product.sku || product.id;

  let discountPercentage = 0;
  if (currentBrl && previousBrl && currentBrl.amount < previousBrl.amount) {
    discountPercentage = Math.round(
      ((previousBrl.amount - currentBrl.amount) / previousBrl.amount) * 100
    );
  }

  const galleryImages =
    product.images && product.images.length > 0
      ? product.images
      : product.image
        ? [product.image]
        : [];

  const currentImage = galleryImages[activeImageIdx] || product.image || null;

  const handleAdd = () => {
    addToCart({
      ...product,
      price: currentBrl ? currentBrl.formatted : product.price,
    });
  };

  // Parse description lines into paragraphs and bullet lists safely (no innerHTML)
  const descriptionLines = (product.description || "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  // Merge specs with base metadata so table is always informative
  const specEntries: Array<[string, string]> = [];
  const seenKeys = new Set<string>();

  const pushSpec = (k: string, v?: string) => {
    if (!v || !v.trim()) return;
    const norm = k.toLowerCase();
    if (seenKeys.has(norm)) return;
    seenKeys.add(norm);
    specEntries.push([k, v.trim()]);
  };

  pushSpec("SKU / Referência", productRef);
  pushSpec("Categoria", product.categoryLabel || product.category);

  if (product.specs) {
    for (const [key, val] of Object.entries(product.specs)) {
      pushSpec(key, val);
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border sticky top-0 z-30 bg-background/90 backdrop-blur-xs">
        <div className="max-w-[1300px] mx-auto px-4 md:px-8 py-4 flex items-center justify-between gap-4">
          <Link href="/">
            <BrandMark />
          </Link>
          <button
            type="button"
            onClick={handleBack}
            className="inline-flex items-center gap-2 text-[13px] text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar ao catálogo</span>
          </button>
        </div>
      </header>

      <main className="max-w-[1300px] mx-auto px-4 md:px-8 py-8 md:py-12">
        {/* Galeria + resumo comercial */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-12">
          <div className="lg:col-span-7 flex flex-col gap-3">
            <div className="relative h-72 sm:h-96 md:h-[480px] bg-white rounded flex items-center justify-center p-8 overflow-hidden">
              <div className="absolute top-3 left-3 z-10 flex flex-wrap gap-1.5">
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

              {galleryImages.length > 1 && (
                <div className="absolute top-3 right-3 z-10 text-[11px] text-foreground bg-background/80 rounded-sm px-2 py-0.5 tabular-nums">
                  {activeImageIdx + 1} / {galleryImages.length}
                </div>
              )}

              {currentImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={currentImage}
                  alt={productName}
                  fetchPriority="high"
                  className="object-contain max-h-full max-w-full"
                />
              ) : (
                <div className="text-neutral-400 font-mono text-xs tracking-widest uppercase">
                  Sem imagem disponível
                </div>
              )}

              {galleryImages.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Foto anterior"
                    onClick={() =>
                      setActiveImageIdx((prev) =>
                        prev === 0 ? galleryImages.length - 1 : prev - 1
                      )
                    }
                    className="left-3 absolute top-1/2 -translate-y-1/2 p-2 rounded-sm bg-background/80 text-foreground hover:text-khaki transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Próxima foto"
                    onClick={() =>
                      setActiveImageIdx((prev) =>
                        prev === galleryImages.length - 1 ? 0 : prev + 1
                      )
                    }
                    className="right-3 absolute top-1/2 -translate-y-1/2 p-2 rounded-sm bg-background/80 text-foreground hover:text-khaki transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>

            {galleryImages.length > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {galleryImages.map((imgUrl, idx) => {
                  const isSelected = idx === activeImageIdx;
                  return (
                    <button
                      key={imgUrl + idx}
                      type="button"
                      onClick={() => setActiveImageIdx(idx)}
                      aria-label={`Selecionar foto ${idx + 1}`}
                      aria-current={isSelected}
                      className={`h-16 w-20 flex-shrink-0 bg-white rounded-sm p-1.5 flex items-center justify-center border-2 transition-all cursor-pointer ${
                        isSelected ? "border-khaki" : "border-transparent opacity-60 hover:opacity-100"
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={imgUrl}
                        alt={`${productName} - miniatura ${idx + 1}`}
                        loading="lazy"
                        className="object-contain max-h-full max-w-full"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="flex flex-col gap-3">
              <span className="font-mono text-[11px] text-muted-foreground">
                REF. {productRef} · {product.categoryLabel || product.category}
              </span>
              <h1
                style={{ textWrap: "balance" }}
                className="text-2xl md:text-3xl font-medium tracking-[-0.02em] leading-tight text-foreground max-w-none"
              >
                {productName}
              </h1>
            </div>

            <div className="flex items-baseline gap-3 flex-wrap">
              {currentBrl ? (
                <span className="text-3xl md:text-4xl font-semibold tracking-tight tabular-nums">
                  {currentBrl.formatted}
                </span>
              ) : (
                <span className="text-lg text-muted-foreground">Sob Consulta</span>
              )}
              {previousBrl && currentBrl && previousBrl.amount > currentBrl.amount && (
                <span className="text-sm text-muted-foreground line-through tabular-nums">
                  {previousBrl.formatted}
                </span>
              )}
            </div>

            {/* Botões comerciais obrigatórios */}
            <div className="flex flex-col gap-3">
              <div className="flex flex-col sm:flex-row gap-2">
                <button
                  type="button"
                  onClick={handleAdd}
                  className="flex-1 flex items-center justify-center gap-2 bg-accent text-accent-foreground text-sm font-medium py-3 px-4 rounded-sm transition-opacity hover:opacity-90 cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4" />
                  Pedir via WhatsApp
                </button>
                <button
                  type="button"
                  onClick={handleAdd}
                  className="sm:flex-none flex items-center justify-center gap-2 text-foreground/80 text-sm font-medium py-3 px-5 rounded-sm border border-border transition-colors hover:border-khaki hover:text-khaki cursor-pointer"
                >
                  <ShoppingCart className="w-4 h-4" />
                  + Carrinho
                </button>
              </div>
              <p className="text-xs text-muted-foreground">
                Adicione ao orçamento e escolha o consultor da {siteConfig.brandName} no WhatsApp.
              </p>
            </div>
          </div>
        </div>

        {/* Descrição e especificações */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 md:gap-12 mt-14 md:mt-20">
          <section className="lg:col-span-7">
            <h2 className="text-xl font-medium tracking-[-0.01em] text-foreground pb-3 mb-5 border-b border-border max-w-none">
              Descrição
            </h2>

            {descriptionLines.length > 0 ? (
              <div className="flex flex-col gap-2.5 text-sm leading-relaxed text-foreground/85">
                {descriptionLines.map((line, index) => {
                  const isBullet = line.startsWith("• ");
                  const isHeader =
                    !isBullet &&
                    (line.endsWith(":") ||
                      /^(\*as descri|caracter[ií]sticas|especifica[cç][oõ]es|itens inclusos)/i.test(
                        line
                      ));

                  if (isBullet) {
                    return (
                      <div key={index} style={{ textWrap: "pretty" }} className="flex items-start gap-2.5">
                        <span className="text-khaki select-none">•</span>
                        <span>{line.slice(2)}</span>
                      </div>
                    );
                  }

                  if (isHeader) {
                    return (
                      <p key={index} style={{ textWrap: "pretty" }} className="font-medium text-foreground mt-3 first:mt-0">
                        {line}
                      </p>
                    );
                  }

                  return (
                    <p key={index} style={{ textWrap: "pretty" }} className="text-muted-foreground">
                      {line}
                    </p>
                  );
                })}
              </div>
            ) : (
              <p style={{ textWrap: "pretty" }} className="text-sm text-muted-foreground">
                Equipamento catalogado sob referência REF. {productRef} ({productName}). Utilize o botão de WhatsApp para solicitar informações adicionais à equipe técnica.
              </p>
            )}
          </section>

          <section className="lg:col-span-5">
            <h2 className="text-xl font-medium tracking-[-0.01em] text-foreground pb-3 mb-2 border-b border-border max-w-none">
              Especificações
            </h2>

            <div tabIndex={0} role="region" aria-labelledby="specs-table-caption" className="overflow-x-auto max-w-full">
              <table className="w-full text-left border-collapse text-sm">
                <caption id="specs-table-caption" className="sr-only">
                  Especificações técnicas de {productName}
                </caption>
                <tbody className="divide-y divide-border">
                  {specEntries.map(([label, value]) => (
                    <tr key={label}>
                      <th scope="row" className="py-2.5 pr-4 font-normal text-muted-foreground align-top">
                        {label}
                      </th>
                      <td className="py-2.5 text-foreground">{value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
