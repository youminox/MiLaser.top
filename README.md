# MiLaser.top

Guía especializada en español sobre herramientas de medición y nivelación láser para arquitectos, ingenieros, constructores, instaladores y aficionados al bricolaje. Incluye una portada interactiva basada en **Ravel Scroll Film** adaptada a la óptica láser (escenario fijado por scroll a 60fps con curva cúbica monótona de Hermite, riel óptico rotatorio y haz carmesí SVG auto-dibujable), un **Comparador Interactivo de Medición Láser** (alcance, precisión, autonomía, tipo de haz y presupuesto) y **320 artículos SEO verificados** con monetización geolocalizada en Amazon España (`charlielingan-21`) y Amazon USA/Latinoamérica (`charlielingan-20`).

## Arquitectura Técnica y Contenido
- **Framework:** Next.js 16 (App Router) + React 19 + Tailwind CSS v4 + Lenis + Vercel ISR (`revalidate = 86400`, capa `server-only`).
- **Comparador Interactivo de Medición Láser (`/comparador-laser/` y Home `#comparador`):** 32 modelos reales de Amazon (Bosch, Leica, DeWalt, Huepar, Makita, Mileseey, Cigman, Nikon y Topcon) con filtros instantáneos por tipo de equipo, alcance mínimo, precisión profesional, tipo de haz/óptica, autonomía y presupuesto, más comparativa cara a cara (hasta 3 equipos).
- **320 Artículos Únicos (0% Canibalización · 8 Clusters):**
  - **170 artículos transaccionales** (`16 top-ranking`, `92 single-product`, `26 product-type`, `14 brand`, `22 vs-comparison`) con mínimo estricto de `1,100` palabras, tablas técnicas reales, pros/contras y tarjetas Amazon (`rel="nofollow sponsored"`).
  - **150 artículos informativos** enfocados en tendencias reales de búsqueda en español (cálculo de m²/m³ para pintura, azulejos, mortero, laminado, tejados y escaleras; Pitágoras 2/3 puntos; replanteo de cota de 1 m; pladur, falsos techos, alicatado, pendientes; apps Bluetooth/CAD; códigos de error Bosch/Leica; calibración 180° y normativa ISO 16333-1 / IP65) con mínimo estricto de `850` palabras y `0` imágenes.
- **Imágenes WebP (`< 100 KB`):** exactamente **20 fotografías realistas** (`840×560`, `gpt-image-2.5-flare`, `quality: "low"`, `output_format: "webp"`) asignadas exclusivamente a los 20 artículos transaccionales estrella de la Ola Inicial para la galería visual de la Home.
- **Bóveda ISR en Vercel (`revalidate = 86400`, costo `$0 USD`):** **64 artículos activos el Día 1 (20%)** + **256 artículos en bóveda (80%)** liberándose automáticamente en goteo diario uniforme (~2–3/día, 64/mes = 20% mensual) durante 120 días en orden Round-Robin entre los 8 clusters.
- **Chat IA en Español (`gpt-4o-mini`) + Rastreo Global de Clics Amazon (`0 ms` bloqueo):** conectado a Supabase (`milaser-chat`, `milaser_chat_clicks`) y gestionable desde `charlielingan.com/es/admin`.
- **Google AdSense & Legal E-E-A-T:** Auto Ads limpio (`ca-pub-1070738569472471`), `public/ads.txt`, políticas legales completas, `/mapa-del-sitio/` y página de propietario `/carlos-eden-lingan-borja/`.

## Comandos Útiles
- `npm run build` — Compilación de producción Next.js 16 (Turbopack)
- `node scripts/validate-seo-plan.mjs` — Auditoría anti-canibalización y calendario de goteo de `data/seo-plan.json`
- `node scripts/validate-articles.mjs --require-all` — Validación SEO, extensión mínima, tablas, productos Amazon y 0 clichés en los 320 artículos
- `node scripts/audit-site.mjs` — Auditoría técnica completa (320 artículos, 20 WebP `< 100 KB`, Amazon, click tracker, AdSense, Footer, `/carlos-eden-lingan-borja/` y `server-only`)
- `node scripts/manage_vault.mjs status` — Estado de artículos activos vs bóveda y calendario mensual
- `node scripts/manage_vault.mjs release --count 10` — Adelantar manualmente un lote de bóveda
- `node scripts/generate-image.mjs --all-required` — Pipeline de imágenes con tope estricto de 20

Propiedad de **CARLOS EDEN LINGAN BORJA** (Lima, Peru · `info@charlielingan.com`).
