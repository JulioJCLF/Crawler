import { siteConfig } from "@/config/site";

/**
 * Logo da marca, controlada pela configuração central (src/config/site.ts).
 * Troque o arquivo em /public e o caminho em siteConfig.logo para rebrandar.
 */
export function Logo({ className = "" }: { className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={siteConfig.logo.src}
      alt={siteConfig.logo.alt}
      className={className}
      draggable={false}
    />
  );
}

/** Logo + nome da marca (de siteConfig.brandName). A 1ª palavra em creme, o resto em caqui. */
export function BrandMark() {
  const [first, ...rest] = siteConfig.brandName.split(" ");
  return (
    <div className="flex items-center gap-3">
      <Logo className="h-11 w-11 object-contain" />
      <div className="font-brand font-extrabold uppercase text-xl leading-[0.95] tracking-[0.01em]">
        {first}
        {rest.length > 0 && (
          <>
            <br />
            <span className="text-khaki">{rest.join(" ")}</span>
          </>
        )}
      </div>
    </div>
  );
}
