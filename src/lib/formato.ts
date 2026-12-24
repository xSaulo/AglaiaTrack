import { config } from '../config'

const formato = new Intl.NumberFormat(config.moneda.locale, {
  style: 'currency',
  currency: config.moneda.codigo,
  minimumFractionDigits: config.moneda.decimales,
  maximumFractionDigits: config.moneda.decimales,
})

export function dinero(monto: number): string {
  return formato.format(monto)
}
