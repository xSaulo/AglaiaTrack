import type { TipoMovimiento } from '../types'
import { config } from '../config'

export interface InfoTipo {
  etiqueta: string
  corta: string
  signo: '+' | '−' | ''
  clase: 'venta' | 'tarjeta' | 'efectivo' | 'pago' | 'pendiente' | 'ajuste'
}

export const infoTipos: Record<TipoMovimiento, InfoTipo> = {
  venta: { etiqueta: 'Venta', corta: 'Ventas', signo: '+', clase: 'venta' },
  inversion_tarjeta: {
    etiqueta: `Inversión con tarjeta ${config.tarjeta.nombre}`,
    corta: 'Tarjeta',
    signo: '+',
    clase: 'tarjeta',
  },
  inversion_efectivo: { etiqueta: 'Inversión en efectivo', corta: 'Efectivo', signo: '−', clase: 'efectivo' },
  pago_tarjeta: { etiqueta: `Pago de tarjeta ${config.tarjeta.nombre}`, corta: 'Pagos', signo: '−', clase: 'pago' },
  pendiente: { etiqueta: 'Pago pendiente', corta: 'Pendientes', signo: '', clase: 'pendiente' },
  ajuste: { etiqueta: 'Ajuste de saldo', corta: 'Ajustes', signo: '', clase: 'ajuste' },
}
