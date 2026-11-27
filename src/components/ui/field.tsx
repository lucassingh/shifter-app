import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Controles de formulario nativos con el mismo estilo que `Input`: select y
 * textarea. Nativos a propósito: en el celular abren el selector del sistema.
 */

const control =
  "w-full min-w-0 rounded-lg border border-border-strong bg-surface text-sm text-foreground shadow-card transition-[border-color,box-shadow] duration-150 placeholder:text-muted-foreground focus-visible:border-ring focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/20 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-danger aria-invalid:ring-danger/20";

export function Select({ className, children, ...props }: React.ComponentProps<"select">) {
  return (
    <div className="relative">
      <select className={cn(control, "h-9 appearance-none pl-3 pr-9", className)} {...props}>
        {children}
      </select>
      <ChevronDown
        aria-hidden
        className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
      />
    </div>
  );
}

export function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return <textarea className={cn(control, "min-h-20 px-3 py-2", className)} {...props} />;
}

/** Texto de ayuda o de error debajo de un campo. */
export function FieldHint({
  className,
  error = false,
  ...props
}: React.ComponentProps<"p"> & { error?: boolean }) {
  return (
    <p
      role={error ? "alert" : undefined}
      className={cn("text-xs", error ? "text-danger" : "text-muted-foreground", className)}
      {...props}
    />
  );
}
