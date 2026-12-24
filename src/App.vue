<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import HeroResumen from './components/HeroResumen.vue'
import TarjetaWink from './components/TarjetaWink.vue'
import DonaVentas from './components/DonaVentas.vue'
import PendientesTelefono from './components/PendientesTelefono.vue'
import ListaMovimientos from './components/ListaMovimientos.vue'
import HojaRegistro from './components/HojaRegistro.vue'
import HojaPago from './components/HojaPago.vue'
import VistaTodos from './components/VistaTodos.vue'
import ConexionGitHub from './components/ConexionGitHub.vue'
import CuentaEfectivo from './components/CuentaEfectivo.vue'
import type { MovimientoLocal, MovimientoVista } from './types'
import { calcularCuenta, calcularTotales, ordenar } from './lib/calculos'
import { calcularCiclo } from './lib/tarjeta'
import { hoy } from './lib/fechas'
import { huella, locales } from './lib/locales'
import { cuentaSitio, delSitio, refrescar } from './lib/almacen'
import { config } from './config'

const huellasSitio = computed(() => new Set(delSitio.value.map(huella)))

// Movimientos guardados en este teléfono, marcando los que ya están en el sitio.
const delTelefono = computed<MovimientoLocal[]>(() =>
  locales.value.map((m) => ({ ...m, local: true, subido: huellasSitio.value.has(huella(m)) })),
)

// Para los cálculos y la lista: los del sitio más los del teléfono que aún no se han subido.
const todos = computed<MovimientoVista[]>(() =>
  ordenar([...delSitio.value, ...delTelefono.value.filter((m) => !m.subido)]),
)

const totales = computed(() => calcularTotales(todos.value))
const cuenta = computed(() => calcularCuenta(todos.value, cuentaSitio.value))
const ciclo = computed(() => calcularCiclo(todos.value, hoy(), config.tarjeta.diaCorte, config.tarjeta.diaPago))
const demo = import.meta.env.VITE_DEMO === '1'

// Avisos
const aviso = ref('')
let temporizador: ReturnType<typeof setTimeout> | undefined
function mostrarAviso(texto: string) {
  aviso.value = texto
  clearTimeout(temporizador)
  temporizador = setTimeout(() => (aviso.value = ''), 4000)
}

// Formulario: nuevo o editando
const hojaAbierta = ref(false)
const editando = ref<MovimientoVista | null>(null)
function abrirNuevo() {
  editando.value = null
  hojaAbierta.value = true
}
function abrirEdicion(m: MovimientoVista) {
  editando.value = m
  hojaAbierta.value = true
}

// Pago de un pendiente
const pagando = ref<MovimientoVista | null>(null)

// Vista "Revisar todo" (#todos)
const verTodo = ref(location.hash === '#todos')
// true si la vista se abrió desde el sitio (hay una entrada de historial a la que volver)
let empujado = false
function abrirTodo() {
  verTodo.value = true
  if (location.hash !== '#todos') {
    history.pushState(null, '', '#todos')
    empujado = true
  }
}
function cerrarTodo() {
  if (empujado && location.hash === '#todos') {
    empujado = false
    history.back()
  } else {
    history.replaceState(null, '', location.pathname + location.search)
    verTodo.value = false
  }
}
function alCambiarHash() {
  verTodo.value = location.hash === '#todos'
  if (!verTodo.value) empujado = false
}

onMounted(async () => {
  addEventListener('hashchange', alCambiarHash)
  addEventListener('popstate', alCambiarHash)
  if (demo) return
  try {
    await refrescar()
  } catch (e) {
    mostrarAviso(e instanceof Error ? e.message : 'No se pudo leer GitHub.')
  }
})
onBeforeUnmount(() => {
  removeEventListener('hashchange', alCambiarHash)
  removeEventListener('popstate', alCambiarHash)
})
</script>

<template>
  <HeroResumen :totales="totales" :movimientos="todos" :demo="demo" />
  <main class="contenedor principal">
    <CuentaEfectivo :estado="cuenta" @aviso="mostrarAviso" />
    <TarjetaWink :totales="totales" :ciclo="ciclo" />
    <PendientesTelefono :locales="delTelefono" @aviso="mostrarAviso" />
    <DonaVentas :totales="totales" />
    <ListaMovimientos :movimientos="todos" @editar="abrirEdicion" @pagar="pagando = $event" @todo="abrirTodo" />
    <ConexionGitHub v-if="!demo" @aviso="mostrarAviso" />
    <p class="pie">AGLAIA · los totales se acumulan desde el primer movimiento</p>
  </main>
  <HojaRegistro
    :abierta="hojaAbierta"
    :editando="editando"
    @abrir="abrirNuevo"
    @cerrar="hojaAbierta = false"
    @guardado="mostrarAviso"
  />
  <HojaPago :pendiente="pagando" @cerrar="pagando = null" @aviso="mostrarAviso" />
  <VistaTodos
    v-if="verTodo"
    :movimientos="todos"
    @cerrar="cerrarTodo"
    @editar="abrirEdicion"
    @pagar="pagando = $event"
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
  z-index: 60;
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
