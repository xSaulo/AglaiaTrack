<script setup lang="ts">
import { computed, ref } from 'vue'
import HeroResumen from './components/HeroResumen.vue'
import TarjetaWink from './components/TarjetaWink.vue'
import DonaVentas from './components/DonaVentas.vue'
import PendientesTelefono from './components/PendientesTelefono.vue'
import ListaMovimientos from './components/ListaMovimientos.vue'
import HojaRegistro from './components/HojaRegistro.vue'
import datos from './data/movimientos.json'
import type { DatosMovimientos, Movimiento, MovimientoLocal, MovimientoVista } from './types'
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

// Hoja del formulario: nueva o editando un movimiento del teléfono.
const hojaAbierta = ref(false)
const editando = ref<Movimiento | null>(null)

function abrirNuevo() {
  editando.value = null
  hojaAbierta.value = true
}

function abrirEdicion(m: Movimiento) {
  const { id, fecha, tipo, monto, descripcion } = m
  editando.value = { id, fecha, tipo, monto, descripcion }
  hojaAbierta.value = true
}

const aviso = ref('')
let temporizador: ReturnType<typeof setTimeout> | undefined
function mostrarAviso(texto: string) {
  aviso.value = texto
  clearTimeout(temporizador)
  temporizador = setTimeout(() => (aviso.value = ''), 3500)
}
</script>

<template>
  <HeroResumen :totales="totales" :demo="demo" />
  <main class="contenedor principal">
    <TarjetaWink :totales="totales" :ciclo="ciclo" />
    <PendientesTelefono :locales="delTelefono" />
    <DonaVentas :totales="totales" />
    <ListaMovimientos :movimientos="todos" @editar="abrirEdicion" />
    <p class="pie">AGLAIA · los totales se acumulan desde el primer movimiento</p>
  </main>
  <HojaRegistro
    :abierta="hojaAbierta"
    :editando="editando"
    @abrir="abrirNuevo"
    @cerrar="hojaAbierta = false"
    @guardado="mostrarAviso"
  />
  <Transition name="aviso">
    <p v-if="aviso" class="aviso" role="status">{{ aviso }}</p>
  </Transition>
</template>

<style scoped>
.principal {
  position: relative;
  display: grid;
  gap: 1rem;
  margin-top: -4.25rem;
  padding-bottom: 6.5rem;
}

.pie {
  text-align: center;
  font-size: 0.72rem;
  color: var(--color-texto-suave);
  padding-top: 0.5rem;
}

.aviso {
  position: fixed;
  left: 50%;
  bottom: calc(env(safe-area-inset-bottom, 0px) + 5.25rem);
  transform: translateX(-50%);
  z-index: 40;
  width: min(420px, calc(100% - 2rem));
  padding: 0.8rem 1rem;
  border-radius: 14px;
  background: var(--aglaia-ciruela);
  color: var(--aglaia-crema);
  border: 1px solid rgba(217, 185, 126, 0.5);
  font-size: 0.85rem;
  box-shadow: var(--sombra-fuerte);
}

.aviso-enter-active,
.aviso-leave-active {
  transition: opacity 0.25s, transform 0.25s;
}

.aviso-enter-from,
.aviso-leave-to {
  opacity: 0;
  transform: translate(-50%, 10px);
}
</style>
