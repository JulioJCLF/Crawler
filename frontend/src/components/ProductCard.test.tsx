import { describe, it, expect, vi, afterEach } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { CartProvider } from "@/providers/CartProvider";
import { ProductCard } from "@/components/ProductCard";
import { Radar } from "@/components/layout/Radar";
import { BrandMark } from "@/components/layout/Logo";
import { siteConfig } from "@/config/site";
import type { Product } from "@/types";

const product: Product = {
  id: "777",
  sku: "132473",
  name: "RIFLE SNIPER SPRING VSR-10",
  price: "100.00",
  url: "https://example.com/p/777",
  image: "",
  category: "sniper",
  categoryLabel: "Sniper",
  changeType: "new",
};

describe("Rebranding minimalista (REQ-029)", () => {
  it("CA1: o card continua com preço em reais, Pedir via WhatsApp e + Carrinho", () => {
    render(
      <CartProvider>
        <ProductCard product={product} />
      </CartProvider>
    );

    expect(screen.getByText(/R\$\s?\d/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Pedir via WhatsApp/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /\+ Carrinho/i })).toBeInTheDocument();
    expect(screen.getByText("Novo")).toBeInTheDocument();
    expect(screen.getByText(/REF\. 132473/)).toBeInTheDocument();
  });

  it("CA2: as novidades aparecem numa faixa acima do catálogo, com botões para passar", () => {
    render(
      <CartProvider>
        <Radar products={[product, { ...product, id: "778", changeType: "restock" }, { ...product, id: "779", changeType: undefined }]} />
      </CartProvider>
    );

    expect(screen.getByRole("heading", { name: "Novidades" })).toBeInTheDocument();
    expect(screen.getByText("2 nas últimas 24h")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Próximas novidades" })).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /Pedir via WhatsApp/i })).toHaveLength(2);
  });

  it("CA3: o nome da marca vem da configuração da loja, não do código", () => {
    render(<BrandMark />);
    const [first] = siteConfig.brandName.split(" ");
    expect(screen.getByText(first, { exact: false })).toBeInTheDocument();
    expect(screen.getByAltText(siteConfig.logo.alt)).toBeInTheDocument();
  });

  describe("CA4: as novidades passam sozinhas", () => {
    afterEach(() => vi.useRealTimers());

    const renderRadar = () => {
      const scrollBy = vi.fn();
      Element.prototype.scrollBy = scrollBy;
      Element.prototype.scrollTo = vi.fn();
      render(
        <CartProvider>
          <Radar products={[product, { ...product, id: "778", changeType: "restock" }]} />
        </CartProvider>
      );
      const track = screen.getAllByRole("button", { name: /Pedir via WhatsApp/i })[0].closest(".snap-x") as HTMLElement;
      Object.defineProperties(track, { scrollWidth: { value: 1000 }, clientWidth: { value: 300 } });
      return { scrollBy, track };
    };

    it("avança a cada 4 segundos", () => {
      vi.useFakeTimers();
      const { scrollBy } = renderRadar();
      act(() => vi.advanceTimersByTime(4000));
      expect(scrollBy).toHaveBeenCalledTimes(1);
    });

    it("para enquanto o mouse está em cima", () => {
      vi.useFakeTimers();
      const { scrollBy, track } = renderRadar();
      fireEvent.pointerEnter(track);
      act(() => vi.advanceTimersByTime(8000));
      expect(scrollBy).not.toHaveBeenCalled();
      fireEvent.pointerLeave(track);
      act(() => vi.advanceTimersByTime(4000));
      expect(scrollBy).toHaveBeenCalledTimes(1);
    });
  });
});
