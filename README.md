# AglaiaTrack

Control de ingresos, inversiones y ganancias de **AGLAIA**. Solo frontend, sin base de datos: todos los movimientos viven en `src/data/movimientos.json`.

- **Stack:** Vite + Vue 3 + TypeScript, CSS propio (sin Tailwind). Diseño pensado primero para el teléfono.
- **Publicación:** cada push a `main` compila y publica en GitHub Pages con GitHub Actions (`.github/workflows/deploy.yml`).
- **Sitio:** https://xsaulo.github.io/AglaiaTrack/

## Cómo se registra un movimiento

1. Agregar un objeto al arreglo `movimientos` de `src/data/movimientos.json`.
2. Commit y push a `main`. El sitio se actualiza solo en uno o dos minutos.

### Desde el formulario del sitio

El botón **Registrar** abre el formulario. Guarda en el navegador de ese teléfono (localStorage), no en el repo. Esos movimientos se ven marcados como "Solo en este teléfono" y se suman a los totales de ese teléfono. Los del teléfono se pueden **editar** o **eliminar** desde la lista (botón Editar). Con "Copiar para enviar" se copian en JSON; se pegan en el chat, se agregan a `movimientos.json` (con su `id`) y se hace push. Cuando el sitio ya los tiene, el teléfono los reconoce (misma fecha, tipo, monto y descripción), deja de contarlos dos veces y ofrece quitarlos.

Los movimientos que ya están en `movimientos.json` no se editan desde el sitio: el botón "Corregir" indica que se pida el cambio por el chat, y se corrige en el JSON.

### Formato

```json
{
  "movimientos": [
    {
      "id": "2026-12-24-01",
      "fecha": "2026-12-24",
      "tipo": "venta",
      "monto": 25000,
      "descripcion": "2 lip tint a clienta"
    }
  ]
}
```

| Campo | Qué lleva |
|---|---|
| `id` | Único. Fecha + número del día: `AAAA-MM-DD-01`, `AAAA-MM-DD-02`… |
| `fecha` | `AAAA-MM-DD`, la fecha del movimiento (para la tarjeta, la fecha de la compra o del pago). |
| `tipo` | Uno de los cuatro tipos de abajo. |
| `monto` | Número positivo, sin símbolo ni separadores (`25000`, no `₡25.000`). |
| `descripcion` | Qué se vendió, qué se compró o para qué se usó. |

### Tipos

| `tipo` | Qué es | Efecto |
|---|---|---|
| `venta` | Dinero que entra por ventas a clientes | Suma a las ganancias |
| `inversion_tarjeta` | Compra para el negocio con la tarjeta de crédito Wink | Suma a la deuda de la tarjeta |
| `inversion_efectivo` | Compra para el negocio con efectivo de las ganancias | Resta de las ganancias |
| `pago_tarjeta` | Pago de la tarjeta hecho con las ganancias | Resta de las ganancias y baja la deuda |

## Cálculos

- **Ganancias actuales** = ventas − inversión en efectivo − pagos de tarjeta
- **Deuda tarjeta** = inversión con tarjeta − pagos de tarjeta
- **Total invertido** = inversión con tarjeta + inversión en efectivo
- **Balance neto** = ganancias actuales − deuda tarjeta

Los totales son acumulados desde el inicio, no por mes.

### Tarjeta Wink

Corte el día 7 de cada mes y pago el día 4 del mes siguiente (configurable en `src/config.ts`).

- **Próximo pago:** compras con tarjeta del período cerrado (del 8 al 7) menos los pagos registrados después de ese corte.
- **Corte en curso:** compras con tarjeta del período abierto, que se pagan el 4 del mes después de su corte.

La calculadora de pago del sitio solo simula; no guarda nada.

## Estructura

```
public/               ícono de la pestaña
src/assets/           logo
src/config.ts         marca, moneda y días de corte y pago de la tarjeta
src/data/             movimientos.json (los datos)
src/types.ts          tipos de movimiento
src/lib/              cálculos de totales, ciclo de la tarjeta, movimientos del teléfono, fechas y formato
src/components/       componentes Vue
src/styles/           theme.css (paleta de AGLAIA) y base.css
```

## Moneda, colores y logo

- **Moneda:** `src/config.ts` → `moneda` (`CRC` colones o `USD` dólares).
- **Colores:** variables CSS en `src/styles/theme.css`, tomadas del logo (ciruela `#2a1820`, dorado `#d9b97e`, crema `#faf6f1`, bronce `#8a7053`); cambiarlas ahí cambia todo el sitio.
- **Logo:** `src/assets/logo.png` (el arco con la palabra AGLAIA, recortado del logo oficial); ícono de la pestaña en `public/favicon.svg`.

## Desarrollo local

```bash
npm install
npm run dev
npm run build
```
