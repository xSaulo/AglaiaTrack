<script setup lang="ts">
import { onBeforeUnmount, watch } from 'vue'
import type { Movimiento } from '../types'
import FormularioMovimiento from './FormularioMovimiento.vue'

const props = defineProps<{ abierta: boolean; editando: Movimiento | null }>()
const emit = defineEmits<{ guardado: [mensaje: string]; abrir: []; cerrar: [] }>()

function cerrar() {
  emit('cerrar')
}

function alGuardar(mensaje: string) {
  emit('cerrar')
  emit('guardado', mensaje)
}

function tecla(e: KeyboardEvent) {
  if (e.key === 'Escape') cerrar()
}

watch(() => props.abierta, (v) => {
  document.body.style.overflow = v ? 'hidden' : ''
  if (v) addEventListener('keydown', tecla)
  else removeEventListener('keydown', tecla)
})

onBeforeUnmount(() => removeEventListener('keydown', tecla))
</script>

<template>
  <button type="button" class="fab" aria-label="Registrar movimiento" @click="emit('abrir')">
    <span class="fab__mas" aria-hidden="true">+</span>
    <span>Registrar</span>
  </button>

  <Transition name="hoja">
    <div v-if="abierta" class="fondo" @click.self="cerrar">
      <div class="hoja" role="dialog" aria-modal="true" :aria-label="editando ? 'Editar movimiento' : 'Registrar movimiento'">
        <span class="hoja__asa" aria-hidden="true"></span>
        <button type="button" class="hoja__cerrar" aria-label="Cerrar" @click="cerrar">✕</button>
        <FormularioMovimiento :key="editando?.id ?? 'nuevo'" :editando="editando" @guardado="alGuardar" />
      </div>
    </div>
  </Transition>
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

.fondo {
  position: fixed;
  inset: 0;
  z-index: 30;
  background: rgba(42, 24, 32, 0.55);
  backdrop-filter: blur(3px);
  display: flex;
  align-items: flex-end;
  justify-content: center;
}

.hoja {
  position: relative;
  width: min(560px, 100%);
  max-height: 92vh;
  overflow-y: auto;
  background: var(--color-superficie);
  border-radius: 28px 28px 0 0;
  padding: 1.75rem 1.25rem calc(env(safe-area-inset-bottom, 0px) + 1.5rem);
  box-shadow: 0 -10px 40px rgba(42, 24, 32, 0.3);
}

.hoja__asa {
  position: absolute;
  top: 0.6rem;
  left: 50%;
  transform: translateX(-50%);
  width: 44px;
  height: 5px;
  border-radius: 999px;
  background: var(--color-borde);
}

.hoja__cerrar {
  position: absolute;
  top: 1rem;
  right: 1rem;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: none;
  background: var(--color-fondo);
  color: var(--color-texto);
  cursor: pointer;
}

.hoja-enter-active,
.hoja-leave-active {
  transition: opacity 0.25s ease;
}

.hoja-enter-active .hoja,
.hoja-leave-active .hoja {
  transition: transform 0.3s ease;
}

.hoja-enter-from,
.hoja-leave-to {
  opacity: 0;
}

.hoja-enter-from .hoja,
.hoja-leave-to .hoja {
  transform: translateY(100%);
}
</style>
