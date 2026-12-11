// Genera docs/catalogo.csv (una fila por variante) y docs/catalogo.json
// a partir de src/data/productos.ts.  Uso: npm run catalogo
import { writeFileSync } from "node:fs";
import { categorias, productos } from "../src/data/productos.ts";

const nombreCategoria = Object.fromEntries(categorias.map((c) => [c.slug, c.nombre]));
const columnas = ["sku_variante", "sku", "nombre", "slug", "categoria", "talla", "color", "precio_usd", "stock_total_producto", "descripcion_corta", "imagen", "etiquetas", "destacado", "estado"];
const celda = (v: unknown) => {
  const t = String(v ?? "");
  return /[",\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
};

const filas: string[] = [columnas.join(",")];
for (const p of productos) {
  const tallas = p.tallas?.length ? p.tallas : [""];
  for (const talla of tallas) {
    for (const color of p.colores) {
      const sufijo = [talla, color.nombre].filter(Boolean).map((x) => x.split(" ")[0].slice(0, 3).toUpperCase()).join("-");
      filas.push([
        `${p.sku}-${sufijo}`, p.sku, p.nombre, p.slug, nombreCategoria[p.categoria], talla, color.nombre,
        p.precio.toFixed(2), p.stock, p.descripcionCorta, p.imagen ?? "[PENDIENTE] foto", p.etiquetas.join(" | "),
        p.destacado ? "sí" : "no", "activo",
      ].map(celda).join(","));
    }
  }
}

writeFileSync(new URL("../docs/catalogo.csv", import.meta.url), "\uFEFF" + filas.join("\r\n") + "\r\n", "utf8");
writeFileSync(new URL("../docs/catalogo.json", import.meta.url), JSON.stringify({ categorias, productos }, null, 2) + "\n", "utf8");
console.log(`Catálogo exportado: ${productos.length} productos, ${filas.length - 1} variantes.`);
