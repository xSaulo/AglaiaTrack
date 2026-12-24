// Configuración general del sitio. Cambia aquí y se aplica en todo el sitio.
export const config = {
  marca: 'AGLAIA',
  titulo: 'Control de ingresos',
  // Archivo del logo dentro de /public. Cambia a 'logo.png' cuando se suba el logo real.
  logo: 'logo.svg',

  // Moneda en que se muestran los montos (CRC = colones, USD = dólares).
  moneda: {
    codigo: 'CRC',
    locale: 'es-CR',
    decimales: 0,
  },

  // Tarjeta de crédito usada para invertir.
  tarjeta: {
    nombre: 'Wink',
    diaCorte: 7, // día del mes en que cierra el corte
    diaPago: 4, // día del mes siguiente en que vence el pago
  },
}
