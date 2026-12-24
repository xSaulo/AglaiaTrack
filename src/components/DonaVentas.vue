<script setup lang="ts">
import { computed } from 'vue'
import type { Totales } from '../lib/calculos'
import type { TipoMovimiento } from '../types'
import { dinero } from '../lib/formato'
import IconoTipo from './IconoTipo.vue'
import { config } from '../config'

const props = defineProps<{ totales: Totales }>()

interface Segmento {
  nombre: string
  tipo: TipoMovimiento
  monto: number
  color: string
}

// Cómo se reparte lo vendido: lo que queda, lo invertido en efectivo y lo pagado a la tarjeta.
const segmentos = computed<Segmento[]>(() => [
  { nombre: 'Ganancias disponibles', tipo: 'venta', monto: Math.max(0, props.totales.gananciasActuales), color: 'var(--tipo-venta)' },
  { nombre: 'Invertido en efectivo', tipo: 'inversion_efectivo', monto: props.totales.inversionEfectivo, color: 'var(--tipo-efectivo)' },
  { nombre: `Pagado a la tarjeta ${config.tarjeta.nombre}`, tipo: 'pago_tarjeta', monto: props.totales.pagosTarjeta, color: 'var(--tipo-pago)' },
])

const total = computed(() => segmentos.value.reduce((t, s) => t + s.monto, 0))

const R = 52
const CIRC = 2 * Math.PI * R
const HUECO = 3 // separación entre segmentos

const arcos = computed(() => {
  let acumulado = 0
  return segmentos.value
    .filter((s) => s.monto > 0)
    .map((s) => {
      const largo = total.value > 0 ? (s.monto / total.value) * CIRC : 0
      const arco = { color: s.color, largo: Math.max(0, largo - HUECO), offset: -acumulado }
      acumulado += largo
      return arco
    })
})

function pct(monto: number): string {
  return total.value > 0 ? `${Math.round((monto / total.value) * 100)}%` : '0%'
}

// Inversión total: tarjeta contra efectivo
const invTotal = computed(() => props.totales.totalInvertido)
const pctTarjeta = computed(() => (invTotal.value > 0 ? (props.totales.inversionTarjeta / invTotal.value) * 100 : 0))
</script>

<template>
  <section class="tarjeta dona">
    <div>
      <h2 class="titulo-seccion">¿A dónde se fue lo vendido?</h2>
      <p class="subtitulo">Reparto de tus ventas totales</p>
    </div>

    <div class="dona__grafica">
      <svg viewBox="0 0 140 140" role="img" :aria-label="`Ventas totales ${dinero(totales.ventas)}`">
        <circle cx="70" cy="70" :r="R" class="dona__fondo" />
        <circle
          v-for="(a, i) in arcos"
          :key="i"
          cx="70"
          cy="70"
          :r="R"
          class="dona__arco"
          :style="{ stroke: a.color }"
          :stroke-dasharray="`${a.largo} ${CIRC}`"
          :stroke-dashoffset="a.offset"
        />
      </svg>
      <div class="dona__centro">
        <p class="subtitulo">Ventas</p>
        <p class="dona__total num">{{ dinero(totales.ventas) }}</p>
      </div>
    </div>

    <ul class="leyenda">
      <li v-for="s in segmentos" :key="s.nombre">
        <IconoTipo :tipo="s.tipo" :tamano="36" />
        <span class="leyenda__nombre">{{ s.nombre }}</span>
        <span class="leyenda__pct num">{{ pct(s.monto) }}</span>
        <span class="leyenda__monto num">{{ dinero(s.monto) }}</span>
      </li>
    </ul>
    <p v-if="totales.gananciasActuales < 0" class="aviso">
      Has sacado {{ dinero(-totales.gananciasActuales) }} más de lo vendido.
    </p>

    <div class="inv">
      <div class="inv__fila">
        <p class="inv__titulo">Inversión total</p>
        <p class="inv__total num">{{ dinero(invTotal) }}</p>
      </div>
      <div class="inv__barra">
        <span class="inv__tarjeta" :style="{ width: `${pctTarjeta}%` }"></span>
        <span class="inv__efectivo" :style="{ width: `${invTotal > 0 ? 100 - pctTarjeta : 0}%` }"></span>
      </div>
      <div class="inv__fila inv__fila--chica">
        <span><i class="punto punto--tarjeta"></i>Tarjeta <strong class="num">{{ dinero(totales.inversionTarjeta) }}</strong></span>
        <span><i class="punto punto--efectivo"></i>Efectivo <strong class="num">{{ dinero(totales.inversionEfectivo) }}</strong></span>
      </div>
    </div>
  </section>
</template>

<style scoped>
.dona {
  display: grid;
  gap: 1rem;
}

.dona__grafica {
  position: relative;
  width: min(220px, 70%);
  margin: 0 auto;
  aspect-ratio: 1;
}

.dona__grafica svg {
  width: 100%;
  height: 100%;
  transform: rotate(-90deg);
}

.dona__fondo {
  fill: none;
  stroke: var(--color-fondo);
  stroke-width: 18;
}

.dona__arco {
  fill: none;
  stroke-width: 18;
  stroke-linecap: round;
  transition: stroke-dasharray 0.6s ease;
}

.dona__centro {
  position: absolute;
  inset: 0;
  display: grid;
  place-content: center;
  text-align: center;
  padding: 0 22%;
}

.dona__total {
  font-family: var(--fuente-titulos);
  font-size: 1.35rem;
  font-weight: 600;
  line-height: 1.1;
  overflow-wrap: anywhere;
}

.leyenda {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 0.55rem;
}

.leyenda li {
  display: grid;
  grid-template-columns: auto 1fr auto;
  grid-template-rows: auto auto;
  column-gap: 0.75rem;
  align-items: center;
  padding: 0.55rem 0.65rem;
  border-radius: var(--radio-chico);
  background: var(--color-fondo);
}

.leyenda li > :first-child {
  grid-row: 1 / 3;
}

.leyenda__nombre {
  font-size: 0.88rem;
  font-weight: 600;
}

.leyenda__pct {
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--color-texto-suave);
}

.leyenda__monto {
  grid-column: 2 / 4;
  font-size: 0.8rem;
  color: var(--color-texto-suave);
}

.aviso {
  font-size: 0.82rem;
  color: var(--color-negativo);
}

.inv {
  display: grid;
  gap: 0.45rem;
  padding-top: 0.9rem;
  border-top: 1px solid var(--color-borde);
}

.inv__fila {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 0.25rem 0.75rem;
}

.inv__fila--chica {
  font-size: 0.78rem;
  color: var(--color-texto-suave);
}

.inv__fila--chica strong {
  color: var(--color-texto);
}

.inv__titulo {
  font-weight: 700;
  font-size: 0.9rem;
}

.inv__total {
  font-weight: 800;
}

.inv__barra {
  display: flex;
  height: 12px;
  border-radius: 999px;
  overflow: hidden;
  background: var(--color-fondo);
  gap: 2px;
}

.inv__tarjeta {
  background: var(--tipo-tarjeta);
}

.inv__efectivo {
  background: var(--tipo-efectivo);
}

.punto {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-right: 0.35rem;
}

.punto--tarjeta {
  background: var(--tipo-tarjeta);
}

.punto--efectivo {
  background: var(--tipo-efectivo);
}
</style>
