import { BrandMark } from "@/components/brand/brand-mark";
import { cn } from "@/lib/utils";

/**
 * Isotipo del producto sobre una pastilla clara. Es decorativo: el nombre de la
 * marca siempre aparece como texto al lado.
 */
export function Logo({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-8 shrink-0 place-items-center rounded-[9px] bg-brand-tile text-brand-mark shadow-[inset_0_0_0_1px_rgb(0_0_0/0.05)]",
        className,
      )}
    >
      <BrandMark className="size-[72%]" strokeWidth={2.2} />
    </span>
  );
}
