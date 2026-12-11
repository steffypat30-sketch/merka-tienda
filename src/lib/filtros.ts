import { categorias, productos, type CategoriaSlug, type Color, type Producto } from "../data/productos";

/** Lógica pura de los filtros de la tienda: leer/escribir la URL, filtrar y contar. */

export const ORDENES = {
  destacados: { texto: "Destacados primero", fn: (a: Producto, b: Producto) => Number(!!b.destacado) - Number(!!a.destacado) },
  "precio-asc": { texto: "Precio: menor a mayor", fn: (a: Producto, b: Producto) => a.precio - b.precio },
  "precio-desc": { texto: "Precio: mayor a menor", fn: (a: Producto, b: Producto) => b.precio - a.precio },
  nombre: { texto: "Nombre (A–Z)", fn: (a: Producto, b: Producto) => a.nombre.localeCompare(b.nombre, "es") },
} as const;
export type Orden = keyof typeof ORDENES;

export type Filtros = {
  categorias: CategoriaSlug[];
  q: string;
  min: number;
  max: number;
  colores: string[];
  tallas: string[];
  favoritos: boolean;
  ultimas: boolean;
  orden: Orden;
};

export const PRECIO_MIN = Math.floor(Math.min(...productos.map((p) => p.precio)));
export const PRECIO_MAX = Math.ceil(Math.max(...productos.map((p) => p.precio)));
export const PASO_PRECIO = 0.5;
export const LIMITE_ULTIMAS = 15;

export const slugColor = (nombre: string) => normalizar(nombre).replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

/** Colores de todo el catálogo, sin repetir, en el orden en que aparecen. */
export const COLORES: (Color & { slug: string })[] = [
  ...new Map(productos.flatMap((p) => p.colores).map((c) => [c.nombre, { ...c, slug: slugColor(c.nombre) }])).values(),
];

/** Tallas para filtrar. "Única" agrupa "Única" y "Única (ajustable)". */
export const TALLAS = ["S", "M", "L", "XL", "Única"];
const tallaFiltro = (t: string) => (t.startsWith("Única") ? "Única" : t);

export const PRESETS_PRECIO = [
  { texto: "Hasta $5", min: PRECIO_MIN, max: 5 },
  { texto: "$5 a $15", min: 5, max: 15 },
  { texto: "Más de $15", min: 15, max: PRECIO_MAX },
];

export function normalizar(t: string) {
  return t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

const lista = (v: string | null) => (v ? v.split(",").filter(Boolean) : []);
const numero = (v: string | null, defecto: number) => {
  const n = v === null ? NaN : Number(v);
  return Number.isFinite(n) ? Math.min(PRECIO_MAX, Math.max(PRECIO_MIN, n)) : defecto;
};

export function leerFiltros(p: URLSearchParams): Filtros {
  const orden = p.get("orden");
  let min = numero(p.get("min"), PRECIO_MIN);
  let max = numero(p.get("max"), PRECIO_MAX);
  if (min > max) [min, max] = [max, min];
  return {
    categorias: lista(p.get("categoria")).filter((c): c is CategoriaSlug => categorias.some((x) => x.slug === c)),
    q: p.get("q") ?? "",
    min,
    max,
    colores: lista(p.get("color")).filter((c) => COLORES.some((x) => x.slug === c)),
    tallas: lista(p.get("talla")).filter((t) => TALLAS.includes(t)),
    favoritos: p.get("favoritos") === "1",
    ultimas: p.get("ultimas") === "1",
    orden: orden && orden in ORDENES ? (orden as Orden) : "destacados",
  };
}

export function escribirFiltros(f: Filtros): URLSearchParams {
  const p = new URLSearchParams();
  if (f.categorias.length) p.set("categoria", f.categorias.join(","));
  if (f.q) p.set("q", f.q);
  if (f.min > PRECIO_MIN) p.set("min", String(f.min));
  if (f.max < PRECIO_MAX) p.set("max", String(f.max));
  if (f.colores.length) p.set("color", f.colores.join(","));
  if (f.tallas.length) p.set("talla", f.tallas.join(","));
  if (f.favoritos) p.set("favoritos", "1");
  if (f.ultimas) p.set("ultimas", "1");
  if (f.orden !== "destacados") p.set("orden", f.orden);
  return p;
}

export const FILTROS_VACIOS: Filtros = leerFiltros(new URLSearchParams());

type Faceta = "categorias" | "precio" | "colores" | "tallas" | "favoritos" | "ultimas";

/** Aplica los filtros. `ignorar` deja fuera una faceta, para contar sus opciones. */
export function filtrar(f: Filtros, ignorar?: Faceta): Producto[] {
  const q = normalizar(f.q.trim());
  return productos.filter(
    (p) =>
      (ignorar === "categorias" || !f.categorias.length || f.categorias.includes(p.categoria)) &&
      (ignorar === "precio" || (p.precio >= f.min && p.precio <= f.max)) &&
      (ignorar === "colores" || !f.colores.length || p.colores.some((c) => f.colores.includes(slugColor(c.nombre)))) &&
      (ignorar === "tallas" || !f.tallas.length || (p.tallas ?? []).some((t) => f.tallas.includes(tallaFiltro(t)))) &&
      (ignorar === "favoritos" || !f.favoritos || !!p.destacado) &&
      (ignorar === "ultimas" || !f.ultimas || p.stock <= LIMITE_ULTIMAS) &&
      (!q || normalizar([p.nombre, p.descripcionCorta, p.sku, ...p.etiquetas].join(" ")).includes(q)),
  );
}

export const ordenar = (lista: Producto[], orden: Orden) => [...lista].sort(ORDENES[orden].fn);

export const tieneColor = (p: Producto, slug: string) => p.colores.some((c) => slugColor(c.nombre) === slug);
export const tieneTalla = (p: Producto, talla: string) => (p.tallas ?? []).some((t) => tallaFiltro(t) === talla);

/** Cuántos filtros hay activos (sin contar búsqueda ni orden). */
export function cuantosActivos(f: Filtros) {
  return f.categorias.length + f.colores.length + f.tallas.length + Number(f.favoritos) + Number(f.ultimas) + Number(f.min > PRECIO_MIN || f.max < PRECIO_MAX);
}
