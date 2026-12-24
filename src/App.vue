<script setup lang="ts">
import { computed } from 'vue'
import AppHeader from './components/AppHeader.vue'
import ResumenGanancias from './components/ResumenGanancias.vue'
import TarjetaCredito from './components/TarjetaCredito.vue'
import SimuladorPago from './components/SimuladorPago.vue'
import ListaMovimientos from './components/ListaMovimientos.vue'
import datos from './data/movimientos.json'
import type { DatosMovimientos } from './types'
import { calcularTotales, ordenar } from './lib/calculos'
import { calcularCiclo } from './lib/tarjeta'
import { hoy } from './lib/fechas'
import { config } from './config'

const movimientos = ordenar((datos as DatosMovimientos).movimientos)
const totales = computed(() => calcularTotales(movimientos))
const ciclo = computed(() => calcularCiclo(movimientos, hoy(), config.tarjeta.diaCorte, config.tarjeta.diaPago))
</script>

<template>
  <AppHeader />
  <main class="contenedor principal">
    <ResumenGanancias :totales="totales" />
    <TarjetaCredito :ciclo="ciclo" />
    <SimuladorPago :totales="totales" />
    <ListaMovimientos :movimientos="movimientos" />
  </main>
</template>

<style scoped>
.principal {
  display: grid;
  gap: 1rem;
  padding: 1rem 0 2.5rem;
}

@media (min-width: 760px) {
  .principal {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    align-items: start;
    padding-top: 1.5rem;
  }

  .principal > :first-child,
  .principal > :last-child {
    grid-column: 1 / -1;
  }
}
</style>
