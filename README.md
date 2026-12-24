# AglaiaTrack

Control de ingresos y ganancias de **AGLAIA**. Solo frontend, sin base de datos.

- **Stack:** Vite + Vue 3 + TypeScript, CSS propio (sin Tailwind).
- **Publicación:** cada push a `main` compila y publica en GitHub Pages con GitHub Actions (`.github/workflows/deploy.yml`).
- **Sitio:** https://xsaulo.github.io/AglaiaTrack/

## Estructura

```
public/            logo y archivos estáticos
src/config.ts      nombre de la marca, título y archivo del logo
src/styles/        theme.css (paleta de AGLAIA) y base.css
src/components/    componentes Vue
src/App.vue        página principal
```

## Desarrollo local

```bash
npm install
npm run dev
npm run build
```

## Colores y logo

La paleta está en `src/styles/theme.css` como variables CSS; cambiarlas ahí cambia todo el sitio.
El logo va en `public/` y se indica su nombre en `src/config.ts`.

> El formato de los movimientos (ingresos y gastos) se definirá con los requerimientos de AGLAIA.
