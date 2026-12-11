import { useEffect } from "react";

/**
 * Hace aparecer con animación los elementos con la clase `.revelar` cuando
 * entran en pantalla. Se monta una sola vez en la plantilla: un observador
 * de intersección marca `data-visible` y uno de mutaciones detecta los
 * elementos nuevos (cambios de página, filtros, etc.).
 */
export function useRevelar() {
  useEffect(() => {
    const sinMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mostrar = (el: Element) => ((el as HTMLElement).dataset.visible = "");

    const io = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) {
          if (e.isIntersecting) {
            mostrar(e.target);
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0 },
    );

    const observar = (el: Element) => (sinMovimiento ? mostrar(el) : io.observe(el));
    const buscar = (raiz: Element | Document) => {
      if (raiz instanceof Element && raiz.matches(".revelar:not([data-visible])")) observar(raiz);
      raiz.querySelectorAll(".revelar:not([data-visible])").forEach(observar);
    };

    buscar(document);
    const mo = new MutationObserver((cambios) => {
      for (const c of cambios) c.addedNodes.forEach((n) => n instanceof Element && buscar(n));
    });
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, []);
}

/** Estilo con el retraso de la animación, para escalonar elementos de una lista. */
export const retraso = (ms: number) => ({ "--retraso": `${ms}ms` }) as React.CSSProperties;
