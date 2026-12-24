// Configuración general del sitio. Cambia aquí y se aplica en todo el sitio.
// El logo está en src/assets/logo.png (y el ícono de la pestaña en public/favicon.svg).
export const config = {
  marca: 'AGLAIA',
  titulo: 'Control de ingresos',

  // Moneda en que se muestran los montos (CRC = colones, USD = dólares).
  moneda: {
    codigo: 'CRC',
    locale: 'es-CR',
    decimales: 0,
  },

  // Muestra en "Efectivo total en cuenta" el saldo inicial y "Cuadrar con el banco".
  // Está apagado: la cuenta se calcula solo con los movimientos. Poner true para volver a usarlo.
  mostrarAjustesCuenta: false,

  // Tarjeta de crédito usada para invertir.
  tarjeta: {
    nombre: 'Wink',
    diaCorte: 7, // día del mes en que cierra el corte
    diaPago: 4, // día del mes siguiente en que vence el pago
  },
}
