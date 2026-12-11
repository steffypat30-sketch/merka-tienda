import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import "./fuentes.css";
import "./styles.css";
import App from "./App";
import { ProveedorCarrito } from "./lib/carrito";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <ProveedorCarrito>
        <App />
      </ProveedorCarrito>
    </BrowserRouter>
  </StrictMode>,
);
