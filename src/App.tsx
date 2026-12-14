import { useEffect } from "react";
import { Outlet, Route, Routes, useLocation } from "react-router";
import { Header } from "./components/Header";
import { Footer } from "./components/Footer";
import { AvisoCarrito, CarritoPanel } from "./components/CarritoPanel";
import Inicio from "./pages/Inicio";
import Tienda from "./pages/Tienda";
import PaginaProducto from "./pages/Producto";
import Carrito from "./pages/Carrito";
import Eventos from "./pages/Eventos";
import Blog from "./pages/Blog";
import NoEncontrado from "./pages/NoEncontrado";
import { useRevelar } from "./lib/revelar";
import { usePixel } from "./lib/analitica";
import { BannerCookies } from "./components/BannerCookies";
import { Cookies, Privacidad } from "./pages/Legal";
import Analitica from "./pages/Analitica";
import { Asistente } from "./components/Asistente";

/** Al cambiar de página sube al inicio, o baja a la sección indicada con #. */
function ManejarScroll() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const t = setTimeout(() => document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView({ behavior: "smooth" }), 60);
      return () => clearTimeout(t);
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname, hash]);
  return null;
}

// Vista para el mapa de calor del panel (la página se muestra dentro de un iframe, sin animaciones ni aviso).
if (new URLSearchParams(location.search).get("modo") === "mapa") document.documentElement.classList.add("modo-mapa");

function Plantilla() {
  useRevelar();
  usePixel();
  return (
    <>
      <a href="#contenido" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:shadow">
        Saltar al contenido
      </a>
      <ManejarScroll />
      <Header />
      <main id="contenido">
        <Outlet />
      </main>
      <Footer />
      <CarritoPanel />
      <AvisoCarrito />
      <Asistente />
      <BannerCookies />
    </>
  );
}

export default function App() {
  return (
    <Routes>
      <Route element={<Plantilla />}>
        <Route index element={<Inicio />} />
        <Route path="tienda" element={<Tienda />} />
        <Route path="producto/:slug" element={<PaginaProducto />} />
        <Route path="carrito" element={<Carrito />} />
        <Route path="eventos" element={<Eventos />} />
        <Route path="blog" element={<Blog />} />
        <Route path="privacidad" element={<Privacidad />} />
        <Route path="cookies" element={<Cookies />} />
        <Route path="analitica" element={<Analitica />} />
        <Route path="*" element={<NoEncontrado />} />
      </Route>
    </Routes>
  );
}
