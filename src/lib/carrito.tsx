import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { registrar } from "./analitica";
import { productos, type Producto } from "../data/productos";
import { tienda } from "../data/tienda";

export type Linea = { clave: string; sku: string; cantidad: number; talla?: string; color?: string };
export type LineaDetallada = { linea: Linea; producto: Producto };

type Carrito = {
  lineas: LineaDetallada[];
  cantidadTotal: number;
  total: number;
  abierto: boolean;
  aviso: string;
  abrir: () => void;
  cerrar: () => void;
  agregar: (producto: Producto, opciones?: { talla?: string; color?: string; cantidad?: number }) => void;
  cambiar: (clave: string, cantidad: number) => void;
  quitar: (clave: string) => void;
  vaciar: () => void;
};

const ContextoCarrito = createContext<Carrito | null>(null);
const porSku = new Map(productos.map((p) => [p.sku, p]));
const claveDe = (sku: string, talla?: string, color?: string) => [sku, talla ?? "", color ?? ""].join("|");

/** Acepta solo líneas válidas: el carrito guardado puede venir de una versión anterior o estar dañado. */
function limpiar(valor: unknown): Linea[] {
  if (!Array.isArray(valor)) return [];
  const resultado: Linea[] = [];
  for (const item of valor) {
    if (!item || typeof item !== "object") continue;
    const { sku, cantidad, talla, color } = item as Record<string, unknown>;
    const producto = typeof sku === "string" ? porSku.get(sku) : undefined;
    if (!producto || typeof cantidad !== "number" || !Number.isSafeInteger(cantidad) || cantidad < 1) continue;
    const t = typeof talla === "string" && producto.tallas?.includes(talla) ? talla : undefined;
    const c = typeof color === "string" && producto.colores.some((x) => x.nombre === color) ? color : undefined;
    resultado.push({ clave: claveDe(producto.sku, t, c), sku: producto.sku, cantidad: Math.min(cantidad, producto.stock), talla: t, color: c });
  }
  return resultado;
}

function leerGuardado(): Linea[] {
  try {
    return limpiar(JSON.parse(localStorage.getItem(tienda.claveCarrito) || "[]"));
  } catch {
    return []; // Navegador sin almacenamiento o dato dañado: el carrito empieza vacío.
  }
}

export function ProveedorCarrito({ children }: { children: ReactNode }) {
  const [lineas, setLineas] = useState<Linea[]>(leerGuardado);
  const [abierto, setAbierto] = useState(false);
  const [aviso, setAviso] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(tienda.claveCarrito, JSON.stringify(lineas));
    } catch {
      /* Algunos navegadores bloquean el almacenamiento; el carrito sigue funcionando en esta visita. */
    }
  }, [lineas]);

  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(""), 2600);
    return () => clearTimeout(t);
  }, [aviso]);

  const agregar = useCallback<Carrito["agregar"]>((producto, opciones = {}) => {
    const { talla, color, cantidad = 1 } = opciones;
    const clave = claveDe(producto.sku, talla, color);
    setLineas((previas) => {
      const existente = previas.find((l) => l.clave === clave);
      if (existente) return previas.map((l) => (l.clave === clave ? { ...l, cantidad: Math.min(l.cantidad + cantidad, producto.stock) } : l));
      return [...previas, { clave, sku: producto.sku, cantidad: Math.min(cantidad, producto.stock), talla, color }];
    });
    setAviso(`Agregado: ${producto.nombre}${talla ? ` · talla ${talla}` : ""}`);
    registrar("add_to_cart", { sku: producto.sku, producto: producto.nombre, categoria: producto.categoria, precio: producto.precio, cantidad, ...(talla ? { talla } : {}), ...(color ? { color } : {}) });
  }, []);

  const cambiar = useCallback((clave: string, cantidad: number) => {
    setLineas((previas) =>
      previas.flatMap((l) => {
        if (l.clave !== clave) return [l];
        const stock = porSku.get(l.sku)?.stock ?? 0;
        return cantidad < 1 ? [] : [{ ...l, cantidad: Math.min(cantidad, stock) }];
      }),
    );
  }, []);

  const quitar = useCallback((clave: string) => setLineas((previas) => previas.filter((l) => l.clave !== clave)), []);
  const vaciar = useCallback(() => setLineas([]), []);
  const abrir = useCallback(() => setAbierto(true), []);
  const cerrar = useCallback(() => setAbierto(false), []);

  const valor = useMemo<Carrito>(() => {
    const detalladas = lineas.flatMap((linea) => {
      const producto = porSku.get(linea.sku);
      return producto ? [{ linea, producto }] : [];
    });
    return {
      lineas: detalladas,
      cantidadTotal: detalladas.reduce((s, { linea }) => s + linea.cantidad, 0),
      total: detalladas.reduce((s, { linea, producto }) => s + linea.cantidad * producto.precio, 0),
      abierto, aviso, abrir, cerrar, agregar, cambiar, quitar, vaciar,
    };
  }, [lineas, abierto, aviso, abrir, cerrar, agregar, cambiar, quitar, vaciar]);

  return <ContextoCarrito.Provider value={valor}>{children}</ContextoCarrito.Provider>;
}

export function useCarrito() {
  const ctx = useContext(ContextoCarrito);
  if (!ctx) throw new Error("useCarrito debe usarse dentro de ProveedorCarrito");
  return ctx;
}
