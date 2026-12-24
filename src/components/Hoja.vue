<script setup lang="ts">
import { onBeforeUnmount, watch } from 'vue'

const props = defineProps<{ abierta: boolean; titulo: string }>()
const emit = defineEmits<{ cerrar: [] }>()

function tecla(e: KeyboardEvent) {
  if (e.key === 'Escape') emit('cerrar')
}

watch(
  () => props.abierta,
  (v) => {
    document.body.style.overflow = v ? 'hidden' : ''
    if (v) addEventListener('keydown', tecla)
    else removeEventListener('keydown', tecla)
  },
)

onBeforeUnmount(() => {
  removeEventListener('keydown', tecla)
  document.body.style.overflow = ''
})
</script>

<template>
  <Transition name="hoja">
    <div v-if="abierta" class="fondo" @click.self="emit('cerrar')">
      <div class="hoja" role="dialog" aria-modal="true" :aria-label="titulo">
        <span class="hoja__asa" aria-hidden="true"></span>
        <button type="button" class="hoja__cerrar" aria-label="Cerrar" @click="emit('cerrar')">✕</button>
        <slot />
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.fondo {
  position: fixed;
  inset: 0;
  z-index: 50;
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
