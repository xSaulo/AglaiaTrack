<script setup lang="ts">
import type { MovimientoVista } from '../types'
import Hoja from './Hoja.vue'
import FormularioMovimiento from './FormularioMovimiento.vue'

defineProps<{ abierta: boolean; editando: MovimientoVista | null }>()
const emit = defineEmits<{ guardado: [mensaje: string]; abrir: []; cerrar: [] }>()

function alGuardar(mensaje: string) {
  emit('cerrar')
  emit('guardado', mensaje)
}
</script>

<template>
  <button type="button" class="fab" aria-label="Registrar movimiento" @click="emit('abrir')">
    <span class="fab__mas" aria-hidden="true">+</span>
    <span>Registrar</span>
  </button>

  <Hoja :abierta="abierta" :titulo="editando ? 'Editar movimiento' : 'Registrar movimiento'" @cerrar="emit('cerrar')">
    <FormularioMovimiento :key="editando?.id ?? 'nuevo'" :editando="editando" @guardado="alGuardar" />
  </Hoja>
</template>

<style scoped>
.fab {
  position: fixed;
  right: max(1rem, calc((100vw - 560px) / 2));
  bottom: calc(env(safe-area-inset-bottom, 0px) + 1rem);
  z-index: 20;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  min-height: 54px;
  padding: 0 1.2rem 0 0.75rem;
  border: 1px solid var(--aglaia-dorado);
  border-radius: 999px;
  background: var(--aglaia-ciruela);
  color: var(--aglaia-crema);
  font-weight: 700;
  font-size: 0.95rem;
  box-shadow: var(--sombra-fuerte);
  cursor: pointer;
}

.fab__mas {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: var(--aglaia-dorado);
  color: var(--aglaia-ciruela);
  font-size: 1.4rem;
  line-height: 1;
}
</style>
