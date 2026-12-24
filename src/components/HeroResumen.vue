<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Totales } from '../lib/calculos'
import type { MovimientoVista } from '../types'
import { dinero } from '../lib/formato'
import { config } from '../config'
import logoUrl from '../assets/logo.png'

const props = defineProps<{ totales: Totales; movimientos: MovimientoVista[]; demo?: boolean }>()

// Ventas por mes: la tarjeta muestra el mes actual y se puede ir a meses anteriores.
const ahora = new Date()
const mesActual = `${ahora.getFullYear()}-${String(ahora.getMonth() + 1).padStart(2, '0')}`
const mesVisto = ref(mesActual)

const primerMes = computed(() => {
  const meses = props.movimientos.filter((m) => m.tipo === 'venta').map((m) => m.fecha.slice(0, 7))
  return meses.length ? meses.reduce((a, b) => (a < b ? a : b)) : mesActual
})

function moverMes(mes: string, pasos: number): string {
  const [a, m] = mes.split('-').map(Number)
  const d = new Date(a, m - 1 + pasos, 1)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

const ventasMes = computed(() =>
  props.movimientos.filter((m) => m.tipo === 'venta' && m.fecha.startsWith(mesVisto.value)).reduce((t, m) => t + m.monto, 0),
)

const fmtMes = new Intl.DateTimeFormat('es-CR', { month: 'short', year: 'numeric' })
const nombreMes = computed(() => {
  const [a, m] = mesVisto.value.split('-').map(Number)
  return fmtMes.format(new Date(a, m - 1, 1)).replace('.', '').replace(' de ', ' ')
})
const puedeAtras = computed(() => mesVisto.value > primerMes.value)
const puedeAdelante = computed(() => mesVisto.value < mesActual)

// Arcos de fondo, como en el logo de AGLAIA: [x, alto del arco, opacidad]
const arcos: [number, number, number][] = [
  [-6, 120, 0.55],
  [44, 150, 0.45],
  [94, 95, 0.3],
  [262, 95, 0.3],
  [312, 150, 0.45],
  [362, 120, 0.55],
]
const ANCHO = 44

function arco(x: number, alto: number): string {
  const r = ANCHO / 2
  const base = 220
  const tope = base - alto
  return `M ${x} ${base} V ${tope + r} A ${r} ${r} 0 0 1 ${x + ANCHO} ${tope + r} V ${base}`
}
</script>

<template>
  <section class="hero">
    <svg class="hero__arcos" viewBox="0 0 400 220" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <path v-for="(a, i) in arcos" :key="i" :d="arco(a[0], a[1])" :style="{ opacity: a[2] }" />
    </svg>
    <div class="hero__brillo" aria-hidden="true"></div>

    <div class="contenedor hero__contenido">
      <header class="marca">
        <img :src="logoUrl" :alt="config.marca" class="marca__logo" />
        <p class="marca__sub">{{ config.titulo }}</p>
        <span v-if="demo" class="marca__demo">Datos de ejemplo</span>
      </header>

      <div class="saldo">
        <p class="saldo__etiqueta">Ganancias</p>
        <p class="saldo__monto num">{{ dinero(Math.max(0, totales.balanceNeto)) }}</p>
        <p v-if="totales.balanceNeto < 0" class="saldo__neto saldo__neto--neg">
          Te faltan <strong class="num">{{ dinero(-totales.balanceNeto) }}</strong> para cubrir la deuda de la tarjeta
        </p>
        <p v-else-if="totales.ventas > 0" class="saldo__neto saldo__neto--pos">Ya cubriste lo invertido y la tarjeta</p>
        <p class="saldo__ayuda">Ventas menos todo lo invertido, en efectivo y con tarjeta</p>
        <p v-if="totales.pendientes > 0" class="saldo__cobrar">
          Por cobrar <strong class="num">{{ dinero(totales.pendientes) }}</strong>
        </p>
      </div>

      <div class="stats">
        <div class="stat">
          <span class="stat__punto stat__punto--disponible"></span>
          <p class="stat__etiqueta">Disponible de ventas</p>
          <p class="stat__monto num">{{ dinero(totales.gananciasActuales) }}</p>
        </div>
        <div class="stat stat--mes">
          <div class="stat__mes">
            <span class="stat__punto stat__punto--venta"></span>
            <div class="flechas">
              <button
                type="button"
                class="flecha"
                :disabled="!puedeAtras"
                aria-label="Mes anterior"
                @click="mesVisto = moverMes(mesVisto, -1)"
              >‹</button>
              <button
                type="button"
                class="flecha"
                :disabled="!puedeAdelante"
                aria-label="Mes siguiente"
                @click="mesVisto = moverMes(mesVisto, 1)"
              >›</button>
            </div>
          </div>
          <p class="stat__etiqueta">Ventas · {{ nombreMes }}</p>
          <p class="stat__monto num">{{ dinero(ventasMes) }}</p>
        </div>
        <div class="stat">
          <span class="stat__punto stat__punto--efectivo"></span>
          <p class="stat__etiqueta">Inversión efectivo</p>
          <p class="stat__monto num">{{ dinero(totales.inversionEfectivo) }}</p>
        </div>
        <div class="stat">
          <span class="stat__punto stat__punto--tarjeta"></span>
          <p class="stat__etiqueta">Deuda {{ config.tarjeta.nombre }}</p>
          <p class="stat__monto num">{{ dinero(totales.deudaTarjeta) }}</p>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero {
  position: relative;
  overflow: hidden;
  color: var(--aglaia-crema);
  background: linear-gradient(180deg, var(--degradado-1) 0%, var(--degradado-2) 65%, var(--degradado-3) 100%);
  padding: calc(env(safe-area-inset-top, 0px) + 1.25rem) 0 5.75rem;
  border-radius: 0 0 32px 32px;
}

.hero__arcos {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  width: 100%;
  height: 62%;
  pointer-events: none;
}

.hero__arcos path {
  fill: none;
  stroke: var(--aglaia-bronce);
  stroke-width: 0.8;
}

.hero__brillo {
  position: absolute;
  width: 320px;
  height: 320px;
  left: 50%;
  top: 30%;
  transform: translate(-50%, -50%);
  border-radius: 50%;
  background: radial-gradient(circle, rgba(217, 185, 126, 0.16), transparent 65%);
  pointer-events: none;
}

.hero__contenido {
  position: relative;
  display: grid;
  gap: 1.4rem;
}

.marca {
  position: relative;
  display: grid;
  justify-items: center;
  gap: 0.35rem;
}

.marca__logo {
  width: 92px;
  height: auto;
}

.marca__sub {
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--aglaia-dorado);
}

.marca__demo {
  position: absolute;
  top: 0;
  right: 0;
  font-size: 0.68rem;
  font-weight: 600;
  padding: 0.3rem 0.6rem;
  border-radius: 999px;
  border: 1px solid rgba(217, 185, 126, 0.45);
  color: var(--aglaia-dorado);
}

.saldo {
  text-align: center;
  display: grid;
  gap: 0.35rem;
  justify-items: center;
}

.saldo__etiqueta {
  font-size: 0.82rem;
  color: rgba(250, 246, 241, 0.7);
}

.saldo__monto {
  font-family: var(--fuente-titulos);
  font-size: clamp(3rem, 15vw, 4.2rem);
  font-weight: 600;
  letter-spacing: 0.01em;
  line-height: 1;
  overflow-wrap: anywhere;
}

.saldo__monto--neg {
  color: #f2b3bd;
}

.saldo__neto {
  max-width: 34ch;
  font-size: 0.85rem;
  padding: 0.35rem 0.9rem;
  border-radius: 999px;
}

.saldo__neto--pos {
  background: rgba(61, 138, 99, 0.25);
  border: 1px solid rgba(140, 210, 170, 0.35);
}

.saldo__neto--neg {
  background: rgba(194, 72, 92, 0.25);
  border: 1px solid rgba(240, 160, 175, 0.4);
}

.saldo__cobrar {
  font-size: 0.8rem;
  padding: 0.3rem 0.8rem;
  border-radius: 999px;
  border: 1px dashed rgba(217, 185, 126, 0.6);
  color: var(--aglaia-dorado);
}

.saldo__ayuda {
  font-size: 0.72rem;
  color: rgba(250, 246, 241, 0.55);
}

.stats {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.5rem;
}

.stat {
  padding: 0.75rem 0.7rem;
  border-radius: 16px 16px 12px 12px;
  background: rgba(250, 246, 241, 0.06);
  border: 1px solid rgba(217, 185, 126, 0.28);
  backdrop-filter: blur(8px);
}

.stat__punto {
  display: block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-bottom: 0.45rem;
}

.stat__mes {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: -0.35rem -0.35rem 0.1rem 0;
}

.stat__mes .stat__punto {
  margin-bottom: 0;
}

.flechas {
  display: flex;
  gap: 0.2rem;
}

.flecha {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  border: 1px solid rgba(217, 185, 126, 0.45);
  background: transparent;
  color: var(--aglaia-dorado);
  font-size: 1.05rem;
  line-height: 1;
  cursor: pointer;
}

.flecha:disabled {
  opacity: 0.3;
  cursor: default;
}

.stat__punto--disponible {
  background: var(--aglaia-crema);
}
.stat__punto--venta {
  background: #8fd1ae;
}
.stat__punto--efectivo {
  background: var(--aglaia-dorado);
}
.stat__punto--tarjeta {
  background: #d79ab8;
}

.stat__etiqueta {
  font-size: 0.68rem;
  color: rgba(250, 246, 241, 0.7);
  line-height: 1.2;
}

.stat__monto {
  font-size: 0.92rem;
  font-weight: 700;
  margin-top: 0.15rem;
  overflow-wrap: anywhere;
}
</style>
