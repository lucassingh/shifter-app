"use client";

import { LoaderCircle, Search } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState, useTransition } from "react";
import { Select } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

/**
 * Filtros sincronizados con la URL. El Server Component de la pantalla vuelve
 * a pedir los datos con los nuevos `searchParams`. Al cambiar un filtro se
 * vuelve a la página 1.
 */

function useUrlParam(name: string) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();

  const setValue = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(name, value);
    else params.delete(name);
    params.delete("page");
    const query = params.toString();
    startTransition(() => {
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    });
  };

  return { value: searchParams.get(name) ?? "", setValue, pending };
}

type SearchProps = { param?: string; placeholder: string; label: string; className?: string };

export function UrlSearch(props: SearchProps) {
  return (
    <Suspense fallback={<SearchBox {...props} value="" onChange={() => undefined} />}>
      <UrlSearchInner {...props} />
    </Suspense>
  );
}

function UrlSearchInner({ param = "q", ...props }: SearchProps) {
  const { value: initial, setValue, pending } = useUrlParam(param);
  const [value, setLocal] = useState(initial);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const pendingTimer = timer;
    return () => clearTimeout(pendingTimer.current);
  }, []);

  return (
    <SearchBox
      {...props}
      value={value}
      pending={pending}
      onChange={(next) => {
        setLocal(next);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setValue(next.trim()), 280);
      }}
    />
  );
}

function SearchBox({
  placeholder,
  label,
  className,
  value,
  onChange,
  pending = false,
}: Omit<SearchProps, "param"> & { value: string; onChange: (value: string) => void; pending?: boolean }) {
  const Icon = pending ? LoaderCircle : Search;
  return (
    <div className={cn("relative w-full sm:w-72", className)}>
      <Icon
        aria-hidden
        className={cn(
          "pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground",
          pending && "animate-spin",
        )}
      />
      <Input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={label}
        aria-busy={pending}
        className="pl-9"
      />
    </div>
  );
}

type SelectProps = {
  param: string;
  label: string;
  /** Texto de la opción vacía ("Todas las especialidades"). */
  allLabel: string;
  options: { value: string; label: string }[];
  className?: string;
};

export function UrlSelect(props: SelectProps) {
  return (
    <Suspense fallback={<SelectBox {...props} value="" onChange={() => undefined} />}>
      <UrlSelectInner {...props} />
    </Suspense>
  );
}

function UrlSelectInner(props: SelectProps) {
  const { value, setValue } = useUrlParam(props.param);
  return <SelectBox {...props} value={value} onChange={setValue} />;
}

function SelectBox({
  label,
  allLabel,
  options,
  className,
  value,
  onChange,
}: SelectProps & { value: string; onChange: (value: string) => void }) {
  return (
    <div className={cn("w-full sm:w-56", className)}>
      <Select aria-label={label} value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">{allLabel}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </Select>
    </div>
  );
}

/** Pestañas que son links: cada una cambia un parámetro de la URL. */
export function UrlTabs({
  items,
  active,
  label,
}: {
  items: { value: string; label: string; href: string; count?: number }[];
  active: string;
  label: string;
}) {
  return (
    <nav aria-label={label} className="scrollbar-thin -mx-1 max-w-full shrink-0 overflow-x-auto px-1">
      <ul className="inline-flex h-9 items-center gap-1 rounded-lg border border-border bg-muted p-1">
        {items.map((item) => {
          const current = item.value === active;
          return (
            <li key={item.value}>
              <Link
                href={item.href}
                scroll={false}
                aria-current={current ? "page" : undefined}
                className={cn(
                  "inline-flex h-7 items-center gap-1.5 whitespace-nowrap rounded-md px-3 text-[13px] font-medium transition-[background-color,color,box-shadow] duration-150",
                  current
                    ? "bg-surface text-foreground shadow-card"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {item.label}
                {item.count !== undefined && (
                  <span className="rounded-full bg-muted px-1.5 text-[11px] tabular-nums text-muted-foreground">
                    {item.count}
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
