<script setup lang="ts">
import { computed } from 'vue'
import AppHeader from './components/AppHeader.vue'
import ResumenGanancias from './components/ResumenGanancias.vue'
import FormularioMovimiento from './components/FormularioMovimiento.vue'
import PendientesTelefono from './components/PendientesTelefono.vue'
import TarjetaCredito from './components/TarjetaCredito.vue'
import SimuladorPago from './components/SimuladorPago.vue'
import ListaMovimientos from './components/ListaMovimientos.vue'
import datos from './data/movimientos.json'
import type { DatosMovimientos, MovimientoLocal, MovimientoVista } from './types'
import { calcularTotales, ordenar } from './lib/calculos'
import { calcularCiclo } from './lib/tarjeta'
import { hoy } from './lib/fechas'
import { huella, locales } from './lib/locales'
import { config } from './config'

const delSitio = (datos as DatosMovimientos).movimientos
const huellasSitio = new Set(delSitio.map(huella))

// Movimientos guardados en este teléfono, marcando los que ya están en movimientos.json.
const delTelefono = computed<MovimientoLocal[]>(() =>
  locales.value.map((m) => ({ ...m, local: true, subido: huellasSitio.has(huella(m)) })),
)

// Para los cálculos y la lista: los del sitio más los del teléfono que aún no se han subido.
const todos = computed<MovimientoVista[]>(() => ordenar([...delSitio, ...delTelefono.value.filter((m) => !m.subido)]))

const totales = computed(() => calcularTotales(todos.value))
const ciclo = computed(() => calcularCiclo(todos.value, hoy(), config.tarjeta.diaCorte, config.tarjeta.diaPago))
const demo = import.meta.env.VITE_DEMO === '1'
</script>

<template>
  <AppHeader />
  <main class="contenedor principal">
    <p v-if="demo" class="demo">Vista previa con datos de ejemplo</p>
    <ResumenGanancias :totales="totales" />
    <FormularioMovimiento />
    <PendientesTelefono :locales="delTelefono" />
    <TarjetaCredito :ciclo="ciclo" />
    <SimuladorPago :totales="totales" />
    <ListaMovimientos :movimientos="todos" />
  </main>
</template>

<style scoped>
.principal {
  display: grid;
  gap: 1rem;
  width: min(680px, 100% - 1.5rem);
  padding: 1rem 0 2.5rem;
}

.demo {
  margin: 0;
  text-align: center;
  font-size: 0.8rem;
  color: var(--color-texto-suave);
}
</style>
