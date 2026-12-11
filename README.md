# MERKA — Tienda en línea

Tienda en línea de **MERKA (Merch & Marketing)**, el merch de la carrera de Marketing de la ESPOCH, en Riobamba.

**Link público:** https://merka-tienda.pages.dev (publicado en Cloudflare Pages desde este repositorio; cada `git push` a `main` la vuelve a publicar).

## Qué tiene la tienda

| Sección | Dirección | Qué hace |
|---|---|---|
| Portada (inicio) | `/` | Portada animada, tarjetas de sección que giran y muestran sus productos, cinta con toda la colección, favoritos, eventos, cómo comprar y preguntas frecuentes |
| Tienda por secciones | `/tienda` | Los 20 productos por sección, con filtros: secciones, barra de precio con histograma, color, talla, favoritos y últimas unidades; búsqueda, orden y animación al filtrar |
| Sección filtrada | `/tienda?categoria=ropa` | Solo los productos de una sección |
| Ficha de producto | `/producto/hoodie-universitario` | Precio, stock, **talla** (S, M, L, XL), color, cantidad, descripción y detalles |
| Carrito | panel lateral y `/carrito` | Carrito guardado en el navegador. El pedido se envía por WhatsApp con talla, color, total, entrega y forma de pago |
| Eventos (generados con IA) | `/eventos` | Calendario de eventos MERKA, cuenta regresiva, botón "Me interesa" (WhatsApp) y "Agregar a mi calendario" (.ics) |
| Blog | `/blog` | Artículos de tendencias de merch con sus fuentes |
| Panel de analítica | `/analitica` | MERKA Analytics: visitas, embudo de compra, origen, dispositivos, productos más vistos y **mapa de calor de clics** (Píxel MERKA). Modo demo con datos simulados y modo real con los datos de tu navegador |
| Política de privacidad | `/privacidad` | Basada en la Ley Orgánica de Protección de Datos Personales del Ecuador |
| Política de cookies | `/cookies` | Tabla de cookies, para qué sirven y cuánto duran |

No se piden ni se guardan datos de tarjeta: el pago se coordina por WhatsApp (transferencia o efectivo al retirar).

## Analítica, píxel y cookies

- **Aviso de cookies** en la primera visita: *Aceptar todo*, *Rechazar* o *Configurar* (necesarias, analítica y marketing). La elección se guarda en la cookie `merka_consent` y se puede cambiar desde el pie de página (*Configurar cookies*).
- **MERKA Analytics** (`src/lib/analitica.ts`) registra páginas vistas y eventos de compra (`view_item`, `add_to_cart`, `begin_checkout`, filtros, búsquedas, WhatsApp) solo si el visitante acepta la analítica.
- **Píxel MERKA** registra cada clic con el elemento y su posición, para el mapa de calor, y la campaña de origen (`?utm_source=instagram`), solo si acepta marketing.
- Todo se guarda en el navegador del visitante (90 días). No se usa Google Analytics ni el píxel de Meta: haría falta crear cuentas reales y los datos saldrían a terceros.
- Para ver el píxel "disparando" en la defensa: en `/analitica` activa *Ver eventos en la consola* y abre la consola del navegador (F12) mientras navegas la tienda.
- El panel `/analitica` muestra **datos simulados** en el modo demo (lo indica en cada gráfico) y los **datos reales** del navegador en el modo *Este navegador*.

## Tecnología

React + Vite + TypeScript + Tailwind CSS. Es un sitio estático: no necesita servidor ni base de datos, por eso se publica gratis en Cloudflare Pages.

## Verla en tu computador

Necesitas [Node.js](https://nodejs.org) 22 o superior.

```sh
npm install
npm run dev
```

Abre http://localhost:5173

Otros comandos:

- `npm run build`: genera la versión final en la carpeta `dist/`.
- `npm run preview`: muestra la versión final en http://localhost:4173
- `npm run catalogo`: exporta el catálogo a `docs/catalogo.csv` y `docs/catalogo.json`.

## Dónde se cambia cada cosa

- `src/data/productos.ts`: los 20 productos (precio, stock, tallas, colores, descripciones, fotos). Precios y stock salen del Excel *Catalogo MERKA 20 productos*.
- `src/data/eventos.ts`: los eventos.
- `src/data/tienda.ts`: WhatsApp, Instagram, TikTok y lugar de retiro.
- `src/data/blog.ts`: los artículos del blog.
- `public/fotos/`: las fotos (formato WebP).

## Publicar: GitHub + Cloudflare Pages

1. **GitHub**: crea un repositorio vacío (por ejemplo `merka-tienda`) y sube esta carpeta:

   ```sh
   git remote add origin https://github.com/USUARIO/merka-tienda.git
   git push -u origin main
   ```

2. **Cloudflare**: entra a https://dash.cloudflare.com → *Workers & Pages* → *Create* → pestaña *Pages* → *Connect to Git* → elige el repositorio `merka-tienda` y usa:

   - Framework preset: **React (Vite)**
   - Build command: `npm run build`
   - Build output directory: `dist`

3. Pulsa *Save and Deploy*. En un par de minutos Cloudflare entrega el link público, por ejemplo `https://merka-tienda.pages.dev`. Ese es el link que se abre con un clic.

Cada vez que subas cambios a GitHub (`git push`), Cloudflare vuelve a publicar la tienda solo.

## Pendientes `[PENDIENTE]`

- Fotos: los 20 productos tienen foto. Las de hoodie, gorra, mochila, tote bag, agenda y termo vienen de la tienda de clase; las otras 14 se generaron con IA en el mismo estilo (fondo gris, logo MKT | MARKETING ESPOCH). Todas son imágenes referenciales y la página del producto lo indica. Cuando haya fotos reales, reemplaza el archivo en `public/fotos/` con el mismo nombre (formato 4:5, por ejemplo 800×1000).
- Confirmar precios: el Excel trae valores de ejemplo y difieren de la tienda de clase (mochila $22 vs $25, agenda $9 vs $8, gorra $9 vs $7, termo $14 vs tomatodo $10).
- Confirmar si los precios incluyen IVA.
- Confirmar fechas y detalles de los eventos (son una propuesta generada con IA).
