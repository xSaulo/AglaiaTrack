# AglaiaTrack

Control de ingresos, inversiones y ganancias de **AGLAIA**. Solo frontend, sin base de datos: todos los movimientos viven en `src/data/movimientos.json`.

- **Stack:** Vite + Vue 3 + TypeScript, CSS propio (sin Tailwind). Diseño pensado primero para el teléfono.
- **Publicación:** cada push a `main` compila y publica en GitHub Pages con GitHub Actions (`.github/workflows/deploy.yml`).
- **Sitio:** https://xsaulo.github.io/AglaiaTrack/

## Cómo se registra un movimiento

Hay tres formas:

1. **Por el chat:** se agrega el movimiento a `src/data/movimientos.json` y se hace push a `main`. El sitio se publica solo en 1 o 2 minutos.
2. **Desde el sitio, con llave de GitHub:** en "Conexión con GitHub" se pega una vez un token fine-grained con acceso solo a este repo (Contents: Read and write). Se guarda únicamente en el localStorage de ese teléfono. Desde ahí, registrar, editar, eliminar, "Ya pagó" y el saldo inicial hacen commit directo al JSON con la API de contenidos de GitHub (reintenta si hubo un cambio al mismo tiempo). El historial completo queda en los commits.
3. **Desde el sitio, sin llave:** se guarda en el localStorage del teléfono, marcado "Solo en este teléfono". Con "Enviar texto" o "Copiar JSON" se pasa por el chat. Cuando el sitio ya tiene ese movimiento (misma fecha, tipo, monto y descripción), el teléfono deja de contarlo y ofrece quitarlo.

Sin llave, los movimientos que ya están en el sitio no se editan desde el teléfono: el botón "Corregir" indica que se pida por el chat.

### Formato

```json
{
  "cuenta": {"saldoInicial":0,"desde":null},
  "movimientos": [
    {"id":"2026-12-24-01","fecha":"2026-12-24","tipo":"venta","monto":25000,"descripcion":"2 lip tint a clienta"}
  ]
}
```

Un movimiento por línea, en JSON compacto, ordenados por fecha y luego por id.

| Campo | Qué lleva |
|---|---|
| `id` | Único. Fecha + número del día: `AAAA-MM-DD-01`, `AAAA-MM-DD-02`… |
| `fecha` | `AAAA-MM-DD`, la fecha del movimiento. |
| `tipo` | Uno de los tipos de abajo. |
| `monto` | Número sin símbolo ni separadores (`25000`). Positivo; solo un `ajuste` puede ser negativo. |
| `descripcion` | Qué se vendió, qué se compró, quién debe o para qué se usó. |
| `editado` | Opcional. Fecha y hora ISO de la última edición hecha desde el sitio. |

`cuenta.saldoInicial` es el saldo de la cuenta de SINPE en la fecha `cuenta.desde` (`AAAA-MM-DD`, o `null` para contar todos los movimientos).

### Tipos

| `tipo` | Qué es | Efecto |
|---|---|---|
| `venta` | Dinero que entra por ventas a clientes | Suma a ganancias y a la cuenta |
| `inversion_tarjeta` | Compra para el negocio con la tarjeta de crédito Wink | Suma a la deuda de la tarjeta |
| `inversion_efectivo` | Compra para el negocio con efectivo de las ganancias | Resta de ganancias y de la cuenta |
| `pago_tarjeta` | Pago de la tarjeta hecho con las ganancias | Resta de ganancias y de la cuenta, baja la deuda |
| `pendiente` | Lo que un cliente todavía debe | No cuenta en ventas ni ganancias; se muestra como "Por cobrar" |
| `ajuste` | Cuadre del efectivo en cuenta con el banco (+ o −) | Solo cambia el efectivo en cuenta |

**"Ya pagó"** en un pendiente: pago completo → el pendiente se convierte en `venta` con la fecha del pago (id nuevo de esa fecha). Abono → se crea una `venta` por el abono y el pendiente baja a lo que falta.

## Cálculos

- **Ganancias** = ventas − inversión en efectivo − deuda de la tarjeta (es decir, ventas − todo lo invertido). Mientras sea negativo se muestra ₡0 y "te faltan ₡X para cubrir la deuda de la tarjeta".
- **Disponible de ventas** = ventas − inversión en efectivo − pagos de tarjeta
- **Deuda tarjeta** = inversión con tarjeta − pagos de tarjeta
- **Total invertido** = inversión con tarjeta + inversión en efectivo
- **Por cobrar** = suma de pendientes
- **Efectivo total en cuenta** = saldo inicial + (ventas − inversión en efectivo − pagos de tarjeta ± ajustes) desde `cuenta.desde`

Los totales son acumulados, no por mes. "Revisar todo" (`#todos`) filtra por texto, tipo y rango de fechas y muestra los totales de lo filtrado.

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
src/lib/              cálculos, ciclo de la tarjeta, guardado (almacen, github, locales), fechas y formato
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
