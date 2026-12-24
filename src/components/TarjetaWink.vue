<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Totales } from '../lib/calculos'
import type { CicloTarjeta } from '../lib/tarjeta'
import { dinero } from '../lib/formato'
import { diasEntre, fechaCorta, hoy } from '../lib/fechas'
import { config } from '../config'

const props = defineProps<{ totales: Totales; ciclo: CicloTarjeta }>()

// El pago que viene: el del corte cerrado si falta pagar algo; si no, el del corte en curso.
const proximo = computed(() => {
  const e = props.ciclo.estado
  if (e && e.pendiente > 0) {
    return { fecha: e.pago, dias: e.diasParaPago, monto: e.pendiente, vencido: e.vencido, cargos: e.cargos, pagado: e.pagado, inicio: e.inicio, corte: e.corte }
  }
  const a = props.ciclo.abierto
  const dias = diasEntre(hoy(), a.pago)
  return { fecha: a.pago, dias: Math.max(0, dias), monto: a.cargos, vencido: false, cargos: a.cargos, pagado: 0, inicio: a.inicio, corte: a.corte }
})

const estadoPagado = computed(() => props.ciclo.estado && props.ciclo.estado.pendiente === 0)

// Anillo de cuenta regresiva (un ciclo dura ~31 días).
const RADIO = 34
const CIRC = 2 * Math.PI * RADIO
const avanceAnillo = computed(() => {
  const d = Math.min(31, Math.max(0, proximo.value.dias))
  return CIRC * (1 - d / 31)
})

const porcentajePagado = computed(() => {
  const total = props.totales.inversionTarjeta
  return total > 0 ? Math.min(100, (props.totales.pagosTarjeta / total) * 100) : 0
})

const textoDias = computed(() => {
  const d = proximo.value.dias
  if (proximo.value.vencido) return `Venció hace ${Math.abs(d)} ${Math.abs(d) === 1 ? 'día' : 'días'}`
  if (d === 0) return 'Vence hoy'
  if (d === 1) return 'Vence mañana'
  return `Faltan ${d} días`
})

// Simulador
const abrirSimulador = ref(false)
const montoSim = ref<number | null>(null)
const pagoSim = computed(() => (montoSim.value && montoSim.value > 0 ? montoSim.value : 0))
</script>

<template>
  <section class="tarjeta wink">
    <!-- Plástico de la tarjeta -->
    <div class="plastico">
      <div class="plastico__fila">
        <span class="plastico__chip" aria-hidden="true"></span>
        <span class="plastico__nombre">{{ config.tarjeta.nombre }}</span>
      </div>
      <p class="plastico__etiqueta">Deuda actual</p>
      <p class="plastico__monto num">{{ dinero(totales.deudaTarjeta) }}</p>
      <div class="plastico__fila plastico__fila--pie">
        <span>Corte día {{ config.tarjeta.diaCorte }}</span>
        <span>Pago día {{ config.tarjeta.diaPago }}</span>
      </div>
    </div>

    <!-- Próximo pago con cuenta regresiva -->
    <div class="pago" :class="{ 'pago--vencido': proximo.vencido }">
      <svg class="anillo" viewBox="0 0 80 80" aria-hidden="true">
        <circle cx="40" cy="40" :r="RADIO" class="anillo__fondo" />
        <circle
          cx="40"
          cy="40"
          :r="RADIO"
          class="anillo__avance"
          :stroke-dasharray="CIRC"
          :stroke-dashoffset="CIRC - avanceAnillo"
        />
        <text x="40" y="38" text-anchor="middle" class="anillo__num">{{ proximo.vencido ? '!' : proximo.dias }}</text>
        <text x="40" y="52" text-anchor="middle" class="anillo__txt">{{ proximo.vencido ? 'vencido' : proximo.dias === 1 ? 'día' : 'días' }}</text>
      </svg>
      <div class="pago__info">
        <p class="pago__titulo">{{ estadoPagado ? 'Corte anterior pagado' : 'Próximo pago' }}</p>
        <p class="pago__monto num">{{ dinero(proximo.monto) }}</p>
        <p class="pago__detalle">{{ textoDias }} · {{ fechaCorta(proximo.fecha) }}</p>
        <p class="pago__detalle">
          Compras del {{ fechaCorta(proximo.inicio) }} al {{ fechaCorta(proximo.corte) }}
          <template v-if="proximo.pagado > 0"> · ya abonaste {{ dinero(proximo.pagado) }}</template>
        </p>
      </div>
    </div>

    <!-- Avance de pago de todo lo cargado -->
    <div class="avance">
      <div class="avance__fila">
        <p class="avance__titulo">Pagado de lo cargado</p>
        <p class="avance__pct num">{{ Math.round(porcentajePagado) }}%</p>
      </div>
      <div class="barra" role="progressbar" :aria-valuenow="Math.round(porcentajePagado)" aria-valuemin="0" aria-valuemax="100">
        <span class="barra__relleno" :style="{ width: `${porcentajePagado}%` }"></span>
      </div>
      <div class="avance__fila avance__fila--chica">
        <span class="num">{{ dinero(totales.pagosTarjeta) }} pagado</span>
        <span class="num">{{ dinero(totales.inversionTarjeta) }} cargado</span>
      </div>
    </div>

    <div class="curso">
      <p>
        Corte en curso <strong class="num">{{ dinero(ciclo.abierto.cargos) }}</strong>
      </p>
      <p class="subtitulo">
        {{ fechaCorta(ciclo.abierto.inicio) }} – {{ fechaCorta(ciclo.abierto.corte) }} · cierra
        {{ ciclo.abierto.diasParaCorte === 0 ? 'hoy' : `en ${ciclo.abierto.diasParaCorte} días` }}
      </p>
    </div>

    <!-- Calculadora de pago -->
    <button type="button" class="simular" :aria-expanded="abrirSimulador" @click="abrirSimulador = !abrirSimulador">
      <span>Calcular un pago con las ganancias</span>
      <span class="simular__flecha" :class="{ abierta: abrirSimulador }" aria-hidden="true">⌄</span>
    </button>
    <div v-if="abrirSimulador" class="sim">
      <div class="sim__fila">
        <input
          id="sim-monto"
          v-model.number="montoSim"
          type="number"
          inputmode="decimal"
          min="0"
          placeholder="Monto a pagar"
          aria-label="Monto a pagar de la tarjeta"
        />
        <button type="button" class="sim__todo" @click="montoSim = Math.max(0, totales.deudaTarjeta)">Toda la deuda</button>
      </div>
      <div v-if="pagoSim > 0" class="sim__res">
        <div>
          <p class="subtitulo">Ganancias quedarían</p>
          <p class="num" :class="{ neg: totales.gananciasActuales - pagoSim < 0 }">
            {{ dinero(totales.gananciasActuales - pagoSim) }}
          </p>
        </div>
        <div>
          <p class="subtitulo">Deuda quedaría</p>
          <p class="num">{{ dinero(totales.deudaTarjeta - pagoSim) }}</p>
        </div>
      </div>
      <p v-if="pagoSim > 0 && totales.gananciasActuales - pagoSim < 0" class="sim__aviso">
        Las ganancias actuales no alcanzan para ese pago.
      </p>
      <p class="subtitulo">Solo calcula, no guarda nada.</p>
    </div>
  </section>
</template>

<style scoped>
.wink {
  display: grid;
  gap: 1.1rem;
}

.plastico {
  position: relative;
  overflow: hidden;
  color: #fff;
  border-radius: 18px;
  padding: 1rem 1.1rem;
  background:
    radial-gradient(90% 120% at 100% 0%, rgba(217, 185, 126, 0.28), transparent 60%),
    linear-gradient(135deg, #2a1820 0%, #4a2a36 60%, #6e4553 100%);
  box-shadow: 0 14px 28px rgba(42, 24, 32, 0.3);
  border: 1px solid rgba(217, 185, 126, 0.35);
  display: grid;
  gap: 0.15rem;
}

.plastico__fila {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.plastico__fila--pie {
  margin-top: 0.6rem;
  font-size: 0.72rem;
  opacity: 0.85;
}

.plastico__chip {
  width: 34px;
  height: 25px;
  border-radius: 6px;
  background: linear-gradient(135deg, #f3d7a6, #c99a5b);
}

.plastico__nombre {
  font-family: var(--fuente-titulos);
  font-weight: 600;
  letter-spacing: 0.2em;
  font-size: 1.2rem;
  color: var(--aglaia-dorado);
}

.plastico__etiqueta {
  margin-top: 0.7rem;
  font-size: 0.75rem;
  opacity: 0.8;
}

.plastico__monto {
  font-family: var(--fuente-titulos);
  font-size: 2.1rem;
  font-weight: 600;
  line-height: 1.1;
  overflow-wrap: anywhere;
}

.pago {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.anillo {
  width: 84px;
  height: 84px;
  flex: none;
}

.anillo__fondo {
  fill: none;
  stroke: var(--tipo-tarjeta-fondo);
  stroke-width: 8;
}

.anillo__avance {
  fill: none;
  stroke: var(--tipo-tarjeta);
  stroke-width: 8;
  stroke-linecap: round;
  transform: rotate(-90deg);
  transform-origin: 40px 40px;
  transition: stroke-dashoffset 0.6s ease;
}

.pago--vencido .anillo__avance {
  stroke: var(--color-negativo);
}

.anillo__num {
  font-size: 20px;
  font-weight: 800;
  fill: var(--color-texto);
}

.anillo__txt {
  font-size: 9px;
  fill: var(--color-texto-suave);
}

.pago__titulo {
  font-size: 0.8rem;
  color: var(--color-texto-suave);
  font-weight: 600;
}

.pago--vencido .pago__titulo {
  color: var(--color-negativo);
}

.pago__monto {
  font-family: var(--fuente-titulos);
  font-size: 1.8rem;
  font-weight: 600;
  line-height: 1.1;
}

.pago__detalle {
  font-size: 0.78rem;
  color: var(--color-texto-suave);
}

.avance {
  display: grid;
  gap: 0.45rem;
}

.avance__fila {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 0.5rem;
}

.avance__fila--chica {
  font-size: 0.75rem;
  color: var(--color-texto-suave);
}

.avance__titulo {
  font-size: 0.9rem;
  font-weight: 700;
}

.avance__pct {
  font-size: 0.9rem;
  font-weight: 800;
  color: var(--tipo-tarjeta);
}

.barra {
  height: 10px;
  border-radius: 999px;
  background: var(--tipo-tarjeta-fondo);
  overflow: hidden;
}

.barra__relleno {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, var(--tipo-tarjeta), var(--aglaia-dorado));
  transition: width 0.6s ease;
}

.curso {
  padding: 0.8rem 0.9rem;
  border-radius: var(--radio-chico);
  background: var(--color-fondo);
  font-size: 0.9rem;
}

.simular {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  min-height: 46px;
  padding: 0 1rem;
  border: 1px dashed var(--aglaia-dorado);
  border-radius: var(--radio-chico);
  background: transparent;
  color: var(--color-primario);
  font-weight: 700;
  font-size: 0.88rem;
  cursor: pointer;
}

.simular__flecha {
  transition: transform 0.2s;
  font-size: 1.1rem;
  line-height: 1;
}

.simular__flecha.abierta {
  transform: rotate(180deg);
}

.sim {
  display: grid;
  gap: 0.7rem;
}

.sim__fila {
  display: flex;
  gap: 0.5rem;
}

.sim input {
  flex: 1;
  font: inherit;
  font-size: 16px;
  min-height: 46px;
  padding: 0 0.9rem;
  border: 1px solid var(--color-borde);
  border-radius: 12px;
  background: var(--color-fondo);
  color: var(--color-texto);
}

.sim__todo {
  border: none;
  border-radius: 12px;
  padding: 0 0.9rem;
  background: var(--color-primario);
  color: var(--aglaia-crema);
  font-weight: 700;
  font-size: 0.8rem;
  cursor: pointer;
  white-space: nowrap;
}

.sim__res {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;
}

.sim__res .num {
  font-size: 1.15rem;
  font-weight: 800;
}

.neg,
.sim__aviso {
  color: var(--color-negativo);
}

.sim__aviso {
  font-size: 0.82rem;
}
</style>
