import { useEffect } from "react";

const BASE = "MERKA — El merch de Marketing ESPOCH";

/** Actualiza el título y la descripción de la pestaña en cada página. */
export function usePagina(titulo: string | null, descripcion?: string) {
  useEffect(() => {
    document.title = titulo ? `${titulo} · MERKA` : BASE;
    if (descripcion) document.querySelector('meta[name="description"]')?.setAttribute("content", descripcion);
  }, [titulo, descripcion]);
}
