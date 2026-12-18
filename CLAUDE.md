@AGENTS.md

# Dashboard starter

Plantilla base de dashboard reutilizable (Next 16 · React 19 · Tailwind 4 · TypeScript).
El objetivo es adaptar marca y navegación en minutos y dedicar el tiempo al
contenido del negocio.

## Adaptar a un cliente nuevo

Todo lo de marca vive en `src/config/`. Orden recomendado:

1. **Colores**: `src/config/theme.css`. Cambiar `--primary`, `--secondary`,
   `--accent` y sus `*-foreground` en el bloque claro y en `[data-theme="dark"]`.
   - Cada `*-foreground` debe tener contraste ≥ 4.5:1 sobre su color.
   - En oscuro, usar una versión más clara del color de marca con texto oscuro encima.
   - Superficies (`--canvas` #f3f3f5, `--surface` blanco) y bordes solo se tocan si el cliente lo pide.
2. **Identidad**: `src/config/site.ts` (name, tagline, logo, locale, version,
   defaultTheme). El logo va en `/public` y se referencia como `"/logo.svg"`.
   Reemplazar también `src/app/icon.svg` (favicon).
3. **Navegación**: `src/config/navigation.ts`. Secciones → items → subitems.
   Un item con `items` es un grupo desplegable y no lleva `href`.
4. **Pantallas**: cada `href` necesita `src/app/(dashboard)/<href>/page.tsx`.
   Para una pantalla todavía vacía usar el placeholder:
   ```tsx
   import { PlaceholderView } from "@/components/views/placeholder-view";
   import { getRouteMetadata } from "@/lib/navigation";

   export const metadata = getRouteMetadata("/mi-ruta");

   export default function Page() {
     return <PlaceholderView href="/mi-ruta" />;
   }
   ```
   Borrar las carpetas de rutas que ya no estén en la navegación.
5. **Tipografía** (opcional): `src/config/fonts.ts`.
6. **Demo**: la home usa los widgets de `src/components/overview/` con datos de
   `src/mocks/fixtures.ts`. Al construir la home real, reemplazar esos
   componentes y sus endpoints.
7. Correr `npm test`: `navigation.test.ts` falla si algún `href` no tiene su `page.tsx`.

## Datos (API)

- Contrato en `src/lib/api/types.ts`; endpoints definidos una sola vez en
  `src/lib/api/endpoints.ts`.
- Server Components: `import { api } from "@/lib/api/server"`.
  Client Components: `import { api } from "@/lib/api/browser"`.
- Sin `API_URL`, todo va a la API simulada de `src/mocks/` (`fixtures.ts` datos
  semilla, `db.ts` estado en memoria, `router.ts` rutas). El servidor la llama
  en proceso; el navegador vía `/api/mock/*`. Ver `.env.example`.
- **Agregar un endpoint**: tipo en `types.ts` → función en `endpoints.ts` →
  ruta en `mocks/router.ts` (+ datos en `fixtures.ts`) → test en `mocks/router.test.ts`.
- **Widget con datos**: Server Component `async` + `AsyncWidget` (Suspense +
  error con "Reintentar"), con un skeleton de la misma forma:
  ```tsx
  <AsyncWidget title="los indicadores" fallback={<StatCardsSkeleton />}>
    <StatCards />
  </AsyncWidget>
  ```
- Filtros y paginación viven en la URL (`searchParams`): ver
  `records-search.tsx` + `records-table.tsx`.
- Mutaciones desde el cliente: API del navegador + `useOptimistic`
  (ver `notifications-menu.tsx`).
- Textos que dependen de `Intl` (fechas, porcentajes) se formatean en el
  servidor con `src/lib/format.ts` y se pasan armados al cliente.
- Backend real: definir `API_URL` y `NEXT_PUBLIC_API_URL`; el token de sesión
  se agrega en `withDefaults` (`src/lib/api/http.ts`). Los errores HTTP llegan
  como `ApiError` (`status`, `message`).
- `MOCK_API_DELAY_MS` simula latencia; `MOCK_API_FAILURE_RATE=1` fuerza errores
  para revisar los estados de falla.

## Permisos (roles)

- Una sola tabla: `src/lib/permisos/index.ts` (CASL). Cada rol da acciones
  sobre sujetos (`can("cancel", turno(t))`), con condición de dueño cuando
  corresponde ("sus turnos", "sus pacientes"). Cada permiso lleva la frase que
  se muestra en Mi perfil.
- Nunca `user.role === …` para decidir qué se puede hacer. Usar:
  - API simulada: `permiso: [acción, sujeto]` obligatorio en cada ruta, y
    `ability.can(…)` con el registro dentro del handler (o `visible()`).
  - Pantallas: `requireAbility(acción, sujeto)` o `getAbility()`.
  - Navegación: `permiso` en cada item de `config/navigation.ts`.
  - Cliente: `useAbility()` o `<Can I="…" a="…">`.
- El ciclo de un turno (qué acción vale en qué estado) está en
  `src/lib/turnos/ciclo.ts`; quién puede hacerla, en los permisos.
- El rol solo decide textos (`titleByRole`) y qué inicio se muestra.
- Al cambiar un permiso: actualizar `permisos.test.ts` y los tests de la API.

## Tests

- Vitest + Testing Library (jsdom). Los archivos `*.test.ts(x)` van junto al código.
- Lógica de servidor y API: agregar `// @vitest-environment node` al inicio.
  `connection()` de `next/server` se mockea (ver `src/lib/api/server.test.ts`).
- Client Components que usan `next/navigation` o la API del navegador: `vi.mock`
  del módulo (ver `records-search.test.tsx`, `notifications-menu.test.tsx`).
- Vitest no renderiza Server Components `async`: testear su lógica (router,
  format) o cubrirlos con tests E2E.
- `format.test.ts` asume `locale: "es-AR"`; ajustarlo si se cambia el idioma.

## Estructura de una pantalla

```tsx
<PageHeader eyebrow="Sección" title="Título" description="…" actions={<Button>…</Button>} />
<PageBody>
  <Card>…</Card>
</PageBody>
```

`PageHeader` es la banda blanca superior; `PageBody` es el contenedor sobre el
canvas gris, de ancho completo y con el mismo padding en los cuatro lados.
Las cards son blancas con borde fino (`Card`, `CardHeader`, `CardTitle`,
`CardDescription`, `CardContent`, `CardFooter`). Las tablas usan
`components/ui/table.tsx` (`Table`, `TableHeader`, `TableBody`, `TableRow`,
`TableHead`, `TableCell`), que ya se alinean con el padding de la card.

## Estados de carga (skeletons)

- Primitiva: `Skeleton` (con shimmer) + `LoadingLabel` (anuncio para lectores
  de pantalla) en `components/ui/skeleton.tsx`.
- Presets en `components/views/skeletons.tsx`: `SkeletonText`, `CardSkeleton`,
  `StatGridSkeleton`, `ChartSkeleton`, `BarListSkeleton`, `TableSkeleton`,
  `PageSkeleton`.
- Regla: el texto fijo (títulos, encabezados de tabla) se muestra real; solo los
  datos van como skeleton, con la misma forma que el contenido final.
- Cada widget con datos lleva el suyo vía `AsyncWidget fallback={…}`.
  `(dashboard)/loading.tsx` muestra `PageSkeleton` cuando una página espera
  datos directo en su `page.tsx`.
- Para verlos con calma: `MOCK_API_DELAY_MS=3000` en `.env.local`.

## Avisos (toasts)

- `import { toast } from "@/lib/toast"` (nunca desde `sonner` directo). El
  `<Toaster />` ya está en el root layout.
- Confirmar cada acción del usuario: `toast.success("…")`; errores con
  `action: { label: "Reintentar", onClick }`; operaciones async con
  `toast.promise(promesa, { loading, success, error })`; acciones reversibles
  con `action: { label: "Deshacer", … }`.
- En tests, mockear `@/lib/toast` y verificar las llamadas
  (ver `notifications-menu.test.tsx`).

## Convenciones

- Colores siempre por token: `bg-primary`, `bg-surface`, `bg-canvas`,
  `text-muted-foreground`, `border-border`, `text-success`… Nunca hex en
  componentes. Tonos suaves con opacidad: `bg-primary/10`.
- Texto sobre fondos tintados con la marca usa `text-foreground` (no el color de
  marca) para que cualquier paleta cumpla contraste.
- `secondary` y `accent` son colores de **marca**, no los grises de shadcn. Si se
  copia un componente de shadcn, cambiar `hover:bg-accent`/`bg-secondary` por
  `hover:bg-muted`/`bg-muted`.
- UI base en `src/components/ui` (Radix vía `radix-ui` + `cva` + `cn`).
  Íconos de `lucide-react` con `aria-hidden` cuando acompañan texto.
- Animación: CSS para micro-interacciones (`active:scale-[0.97]`, curvas
  `ease-snappy`); `motion/react` para alturas `auto` y entradas/salidas. Todo
  respeta `prefers-reduced-motion` (`MotionConfig` + regla global en globals.css).
- Tema y aside colapsado: atributos `data-theme` y `data-sidebar` en `<html>`,
  aplicados por un script inline antes del primer paint (`src/lib/preferences.ts`).
  Variantes de Tailwind: `dark:` y `sidebar-collapsed:`.
- `cacheComponents` está activo: no leer `cookies()`/`headers()` ni usar
  `new Date()` en Server Components prerenderizados sin `<Suspense>`. Para la
  fecha local ver `src/components/overview/today-label.tsx`.
- Componentes del layout que leen la URL (`usePathname`, `useSearchParams`)
  van dentro de `<Suspense>` con un fallback equivalente: en rutas con
  parámetros dinámicos (`/clientes/[id]`) la URL se conoce recién en el request
  y, sin Suspense, el build falla (ver `sidebar.tsx` y `breadcrumbs.tsx`).
- Auth simulada en `src/lib/auth.ts` (`currentUser`, `signIn`, `signOut`).
- Rutas inexistentes muestran el 404 dentro del dashboard
  (`(dashboard)/[...slug]` + `(dashboard)/not-found.tsx`).

## Comandos

```bash
npm run dev         # desarrollo
npm run build       # build de producción (valida tipos)
npm run lint
npm test            # tests una vez
npm run test:watch  # tests en modo watch
```
