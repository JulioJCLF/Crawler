"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import {
  Search,
  X,
  SlidersHorizontal,
  Check,
  RotateCcw,
  Ticket,
  ChevronDown,
  Crosshair,
  Shield,
  Wrench,
  Shirt,
} from "lucide-react";
import { useTheme } from "@/providers/ThemeProvider";
import { CategorySummary } from "@/types";
import { BrandMark } from "@/components/layout/Logo";
import { QUICK_SEARCH_SUGGESTIONS, PRICE_RANGES } from "@/lib/searchUtils";

interface FiltersProps {
  categories: CategorySummary[];
  selectedCategory: string | null;
  onSelectCategory: (category: string | null) => void;
  search: string;
  onSearchChange: (search: string) => void;
  totalCount: number;
  selectedWeight: string | null;
  onSelectWeight: (weight: string | null) => void;
  selectedVestCategory: string | null;
  onSelectVestCategory: (vestCat: string | null) => void;
  selectedBrand: string | null;
  onSelectBrand: (brand: string | null) => void;
  selectedPriceRange: string | null;
  onSelectPriceRange: (rangeId: string | null) => void;
  sortOrder: string;
  onSortChange: (sort: string) => void;
  availableBrands: string[];
}

export const MACRO_CATEGORIES = [
  { slug: "#aeg", label: "Rifles AEG", group: "armas" },
  { slug: "#gbbr", label: "Rifles GBBR", group: "armas" },
  { slug: "#gbb", label: "Pistolas GBB", group: "armas" },
  { slug: "#sniper", label: "Snipers / Spring", group: "armas" },
  { slug: "#shotgun", label: "Shotguns", group: "armas" },
  { slug: "#magazines", label: "Magazines & Carregadores", group: "armas" },
  { slug: "#speedsoft", label: "Speedsoft", group: "armas" },
  { slug: "#granadas", label: "Granadas & Lançadores", group: "armas" },
  { slug: "#miras", label: "Red Dots e Miras", group: "opticos" },
  { slug: "#luz", label: "Lanternas e Lasers", group: "opticos" },
  { slug: "#mount", label: "Trilhos e Mounts", group: "opticos" },
  { slug: "#tracers", label: "Tracers & Silenciadores", group: "opticos" },
  { slug: "#pecas-internas", label: "Peças Internas", group: "pecas" },
  { slug: "#pecas-pistolas", label: "Peças de Pistola (AAP/Hi-Capa)", group: "pecas" },
  { slug: "#motores", label: "Motores", group: "pecas" },
  { slug: "#engrenagens", label: "Engrenagens", group: "pecas" },
  { slug: "#canos", label: "Canos de Precisão", group: "pecas" },
  { slug: "#mosfets", label: "MOSFETs & Gatilhos", group: "pecas" },
  { slug: "buckings", label: "Buckings", group: "pecas" },
  { slug: "#pecas-externas", label: "Peças Externas", group: "pecas" },
  { slug: "#vestuario", label: "Vestuário Tático", group: "vestuario" },
  { slug: "#coldres", label: "Coldres", group: "vestuario" },
  { slug: "#cases", label: "Cases & Maletas", group: "vestuario" },
  { slug: "#hpa", label: "HPA & Ar Comprimido", group: "suprimentos" },
  { slug: "#bbs", label: "Munição (BBs)", group: "suprimentos" },
  { slug: "#suprimentos", label: "Gás e Baterias", group: "suprimentos" },
];

export const CATEGORY_GROUPS = [
  { id: "armas", label: "Armas & Réplicas", icon: Crosshair },
  { id: "opticos", label: "Ópticos & Iluminação", icon: Shield },
  { id: "pecas", label: "Peças & Upgrades", icon: Wrench },
  { id: "vestuario", label: "Vestuário & Suprimentos", icon: Shirt },
];

export const BB_WEIGHTS = [
  "0.20g",
  "0.23g",
  "0.25g",
  "0.28g",
  "0.30g",
  "0.32g",
  "0.36g",
  "0.40g",
  "0.43g",
  "0.45g",
  "0.48g",
  "0.50g",
];

export const VEST_CATEGORIES = [
  { value: "holsters", label: "Holsters" },
  { value: "helmets", label: "Helmets" },
  { value: "headsets", label: "Headsets / Comms" },
  { value: "gloves", label: "Gloves" },
  { value: "vests", label: "Vests & Carriers" },
  { value: "belts", label: "Belts" },
  { value: "uniforms", label: "Uniforms & Apparel" },
  { value: "slings", label: "Slings" },
  { value: "backpacks", label: "Backpacks & Bags" },
  { value: "eyewear", label: "Eyewear & Masks" },
];

const SORT_OPTIONS = [
  { id: "recent", label: "Recentes" },
  { id: "price_asc", label: "Menor R$" },
  { id: "price_desc", label: "Maior R$" },
  { id: "asc", label: "A - Z" },
];

export function Filters({
  selectedCategory,
  onSelectCategory,
  search,
  onSearchChange,
  totalCount,
  selectedWeight,
  onSelectWeight,
  selectedVestCategory,
  onSelectVestCategory,
  selectedBrand,
  onSelectBrand,
  selectedPriceRange,
  onSelectPriceRange,
  sortOrder,
  onSortChange,
  availableBrands,
}: FiltersProps) {
  const [mobileExpanded, setMobileExpanded] = useState(false);

  // Estados dos acordeões colapsáveis (fechados por padrão para manter a barra limpa)
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    categories: false,
    price: false,
    sort: false,
    brand: false,
  });

  const toggleSection = (section: string) => {
    setOpenSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const hasActiveFilters = Boolean(
    search || selectedCategory || selectedBrand || selectedWeight || selectedVestCategory || selectedPriceRange
  );

  const resetAllFilters = () => {
    onSearchChange("");
    onSelectCategory(null);
    onSelectBrand(null);
    onSelectWeight(null);
    onSelectVestCategory(null);
    onSelectPriceRange(null);
  };

  // Encontra labels dos filtros selecionados para exibir no badge dos acordeões
  const activeCategoryMeta = MACRO_CATEGORIES.find((c) => c.slug === selectedCategory);
  const activePriceMeta = PRICE_RANGES.find((p) => p.id === selectedPriceRange);
  const activeSortMeta = SORT_OPTIONS.find((s) => s.id === sortOrder);

  return (
    <aside className="w-full md:w-72 border-b md:border-b-0 md:border-r border-border p-5 md:px-7 md:py-8 flex flex-col gap-8 md:sticky md:top-0 md:h-screen md:overflow-y-auto">
      {/* Marca */}
      <div className="flex items-center justify-between">
        <BrandMark />

        {/* Botão de abrir filtros no celular */}
        <button
          onClick={() => setMobileExpanded(!mobileExpanded)}
          className="md:hidden flex items-center gap-1.5 px-3 py-1.5 rounded-sm border border-border text-xs text-foreground cursor-pointer"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>{mobileExpanded ? "Fechar filtros" : "Filtros"}</span>
        </button>
      </div>

      <div className={`flex flex-col gap-8 ${mobileExpanded ? "flex" : "hidden md:flex"}`}>
        {/* 1. Busca por texto (sempre visível) */}
        <div className="space-y-3">
          <label htmlFor="search-input" className="sr-only">
            Buscar equipamento
          </label>
          <div className="relative">
            <Search className="absolute left-0 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              id="search-input"
              type="text"
              placeholder="Buscar equipamento…"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full text-sm py-2.5 pl-6 pr-7 bg-transparent border-b border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-khaki transition-colors"
            />
            {search && (
              <button
                onClick={() => onSearchChange("")}
                className="absolute right-0 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-0.5 cursor-pointer"
                title="Limpar busca"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Atalhos de busca populares */}
          <div className="flex flex-wrap gap-1.5">
            {QUICK_SEARCH_SUGGESTIONS.map((s) => {
              const active = search.toLowerCase() === s.query.toLowerCase();
              return (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => onSearchChange(active ? "" : s.query)}
                  className={chip(active)}
                >
                  {s.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Sub-filtros que aparecem com a categoria certa (BBs e Vestuário) */}
        {selectedCategory === "#bbs" && (
          <div className="space-y-2.5 animate-in fade-in duration-200">
            <div className="flex items-center justify-between">
              <span className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">Peso da BB</span>
              {selectedWeight && (
                <button onClick={() => onSelectWeight(null)} className="text-[11px] text-muted-foreground hover:text-foreground cursor-pointer">
                  Limpar
                </button>
              )}
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {BB_WEIGHTS.map((w) => {
                const active = selectedWeight === w;
                return (
                  <button key={w} onClick={() => onSelectWeight(active ? null : w)} className={chip(active)}>
                    {w}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {selectedCategory === "#vestuario" && (
          <div className="space-y-2.5 animate-in fade-in duration-200">
            <div className="flex items-center justify-between">
              <span className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">Tipo de equipamento</span>
              {selectedVestCategory && (
                <button onClick={() => onSelectVestCategory(null)} className="text-[11px] text-muted-foreground hover:text-foreground cursor-pointer">
                  Limpar
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {VEST_CATEGORIES.map((v) => {
                const active = selectedVestCategory === v.value;
                return (
                  <button
                    key={v.value}
                    onClick={() => onSelectVestCategory(active ? null : v.value)}
                    className={`${chip(active)} text-left truncate`}
                  >
                    {v.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 3. Filtros recolhíveis */}
        <div>
          <div className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground mb-1">Filtros</div>

          <Section
            label="Categoria"
            summary={activeCategoryMeta?.label ?? "Todas"}
            active={Boolean(activeCategoryMeta)}
            open={openSections.categories}
            onToggle={() => toggleSection("categories")}
          >
            <button
              type="button"
              onClick={() => {
                onSelectCategory(null);
                onSelectBrand(null);
              }}
              className={listItem(selectedCategory === null)}
            >
              <span>Todos os produtos</span>
              <span className="text-[11px] text-muted-foreground">{totalCount}</span>
            </button>

            {CATEGORY_GROUPS.map((group) => {
              const groupCats = MACRO_CATEGORIES.filter(
                (c) =>
                  c.group === group.id ||
                  (group.id === "vestuario" && (c.group === "vestuario" || c.group === "suprimentos"))
              );

              return (
                <div key={group.id} className="pt-3">
                  <div className="text-[11px] uppercase tracking-[0.12em] text-muted-foreground pb-1">{group.label}</div>
                  {groupCats.map((cat) => {
                    const active = selectedCategory === cat.slug;
                    return (
                      <button
                        key={cat.slug}
                        type="button"
                        onClick={() => {
                          onSelectCategory(active ? null : cat.slug);
                          if (cat.slug !== "#bbs") onSelectWeight(null);
                          if (cat.slug !== "#vestuario") onSelectVestCategory(null);
                          onSelectBrand(null);
                        }}
                        className={listItem(active)}
                      >
                        <span className="truncate mr-2">{cat.label}</span>
                        {active && <Check className="w-3.5 h-3.5 flex-shrink-0 text-khaki" />}
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </Section>

          <Section
            label="Faixa de preço"
            summary={activePriceMeta?.label ?? "Todas"}
            active={Boolean(activePriceMeta)}
            open={openSections.price}
            onToggle={() => toggleSection("price")}
          >
            <div className="grid grid-cols-2 gap-1.5">
              <button type="button" onClick={() => onSelectPriceRange(null)} className={chip(selectedPriceRange === null)}>
                Todos os valores
              </button>
              {PRICE_RANGES.map((r) => {
                const active = selectedPriceRange === r.id;
                return (
                  <button key={r.id} type="button" onClick={() => onSelectPriceRange(active ? null : r.id)} className={chip(active)}>
                    {r.label}
                  </button>
                );
              })}
            </div>
          </Section>

          {availableBrands.length > 0 && (
            <Section
              label="Marca"
              summary={selectedBrand ?? `${availableBrands.length} marcas`}
              active={Boolean(selectedBrand)}
              open={openSections.brand}
              onToggle={() => toggleSection("brand")}
            >
              <div className="flex flex-wrap gap-1.5">
                {availableBrands.slice(0, 8).map((b) => {
                  const active = selectedBrand === b;
                  return (
                    <button key={b} type="button" onClick={() => onSelectBrand(active ? null : b)} className={chip(active)}>
                      {b}
                    </button>
                  );
                })}
              </div>

              {availableBrands.length > 8 && (
                <select
                  value={selectedBrand || ""}
                  onChange={(e) => onSelectBrand(e.target.value || null)}
                  className="mt-2.5 w-full text-[13px] p-2 rounded-sm bg-background border border-border text-foreground cursor-pointer focus:outline-none focus:border-khaki"
                >
                  <option value="">Todas as marcas ({availableBrands.length})…</option>
                  {availableBrands.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              )}
            </Section>
          )}

          <Section
            label="Ordenar"
            summary={activeSortMeta?.label || "Padrão"}
            open={openSections.sort}
            onToggle={() => toggleSection("sort")}
          >
            <div className="grid grid-cols-2 gap-1.5">
              {SORT_OPTIONS.map((sort) => (
                <button key={sort.id} type="button" onClick={() => onSortChange(sort.id)} className={chip(sortOrder === sort.id)}>
                  {sort.label}
                </button>
              ))}
            </div>
          </Section>
        </div>

        {/* Rifa oficial (Loteria Federal) */}
        <Link
          href="/rifas"
          className="flex items-center justify-between py-2.5 border-y border-border text-sm text-foreground/80 hover:text-khaki transition-colors group"
        >
          <span className="flex items-center gap-2">
            <Ticket className="w-4 h-4 text-khaki" />
            Rifa Hunting
          </span>
          <span className="text-[11px] text-muted-foreground">Loteria Federal</span>
        </Link>

        {/* 4. Limpar todos os filtros */}
        {hasActiveFilters && (
          <button
            type="button"
            onClick={resetAllFilters}
            className="flex items-center gap-2 text-[13px] text-muted-foreground hover:text-destructive transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Limpar todos os filtros</span>
          </button>
        )}
      </div>
    </aside>
  );
}

const chip = (active: boolean) =>
  `text-[11px] px-2 py-1 rounded-sm border transition-colors cursor-pointer ${
    active
      ? "bg-accent text-accent-foreground border-accent"
      : "text-muted-foreground border-border hover:border-khaki hover:text-foreground"
  }`;

const listItem = (active: boolean) =>
  `w-full flex items-center justify-between text-left text-sm py-1.5 transition-colors cursor-pointer ${
    active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
  }`;

/** Linha recolhível da lista de filtros: rótulo à esquerda, valor atual à direita. */
function Section({
  label,
  summary,
  active = false,
  open,
  onToggle,
  children,
}: {
  label: string;
  summary: string;
  active?: boolean;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  return (
    <div className="border-b border-border">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="w-full flex items-center justify-between py-3 text-sm text-foreground/90 hover:text-foreground cursor-pointer"
      >
        <span>{label}</span>
        <span className="flex items-center gap-1.5">
          <span className={`text-xs max-w-[120px] truncate ${active ? "text-khaki" : "text-muted-foreground"}`}>{summary}</span>
          <ChevronDown className={`w-3.5 h-3.5 text-muted-foreground transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
        </span>
      </button>
      {open && <div className="pb-4 animate-in fade-in duration-150">{children}</div>}
    </div>
  );
}
