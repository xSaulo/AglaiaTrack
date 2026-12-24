<script setup lang="ts">
import { computed, ref } from 'vue'
import type { MovimientoLocal } from '../types'
import { borrarLocales, textoParaEnviar } from '../lib/locales'
import { conectado, subirLocales } from '../lib/almacen'
import { compartirTexto } from '../lib/compartir'

const props = defineProps<{ locales: MovimientoLocal[] }>()
const emit = defineEmits<{ aviso: [texto: string] }>()
const subiendo = ref(false)
const errorSubida = ref('')

async function subir() {
  subiendo.value = true
  errorSubida.value = ''
  try {
    emit('aviso', await subirLocales(porSubir.value))
  } catch (e) {
    errorSubida.value = e instanceof Error ? e.message : 'No se pudo subir.'
  } finally {
    subiendo.value = false
  }
}

async function enviar() {
  const r = await compartirTexto(texto.value)
  if (r === 'copiado') emit('aviso', 'Texto copiado para pegarlo en el chat.')
}

const porSubir = computed(() => props.locales.filter((m) => !m.subido))
const yaSubidos = computed(() => props.locales.filter((m) => m.subido))
const texto = computed(() => textoParaEnviar(porSubir.value))

const copiado = ref(false)
const mostrarTexto = ref(false)
const confirmando = ref(false)

async function copiar() {
  try {
    await navigator.clipboard.writeText(texto.value)
    copiado.value = true
    setTimeout(() => (copiado.value = false), 2500)
  } catch {
    mostrarTexto.value = true
  }
}

function limpiarSubidos() {
  borrarLocales(yaSubidos.value.map((m) => m.id))
}

function borrarTodo() {
  borrarLocales(props.locales.map((m) => m.id))
  confirmando.value = false
}
</script>

<template>
  <section v-if="locales.length" class="tarjeta pendientes">
    <h2>Solo en este teléfono</h2>

    <template v-if="porSubir.length">
      <p class="texto">
        {{ porSubir.length === 1 ? '1 movimiento está guardado solo aquí. Cópialo y pégamelo' : `${porSubir.length} movimientos están guardados solo aquí. Cópialos y pégamelos` }}
        en el chat para subirlos al sitio. Con Editar, en la lista, los corriges o eliminas.
      </p>
      <div class="acciones">
        <button v-if="conectado" type="button" class="boton" :disabled="subiendo" @click="subir">
          {{ subiendo ? 'Subiendo…' : 'Subir al sitio' }}
        </button>
        <button v-else type="button" class="boton" @click="enviar">Enviar texto</button>
        <button type="button" class="boton boton--suave" @click="copiar">{{ copiado ? 'Copiado' : 'Copiar JSON' }}</button>
        <button type="button" class="boton boton--suave" @click="mostrarTexto = !mostrarTexto">
          {{ mostrarTexto ? 'Ocultar texto' : 'Ver texto' }}
        </button>
      </div>
      <p v-if="errorSubida" class="texto texto--error">{{ errorSubida }}</p>
      <textarea v-if="mostrarTexto" readonly :value="texto" rows="8" aria-label="Texto para enviar" @focus="($event.target as HTMLTextAreaElement).select()"></textarea>
    </template>

    <template v-if="yaSubidos.length">
      <p class="texto">
        {{ yaSubidos.length }} {{ yaSubidos.length === 1 ? 'movimiento ya está' : 'movimientos ya están' }} en el sitio y no se
        cuentan dos veces. Puedes quitarlos de este teléfono.
      </p>
      <button type="button" class="boton boton--suave" @click="limpiarSubidos">Quitar los ya subidos</button>
    </template>

    <div v-if="porSubir.length" class="peligro">
      <button v-if="!confirmando" type="button" class="enlace" @click="confirmando = true">Borrar todo lo guardado aquí</button>
      <div v-else class="confirmar">
        <p>¿Borrar {{ locales.length }} movimientos de este teléfono? Los que no me hayas pasado se pierden.</p>
        <div class="acciones">
          <button type="button" class="boton boton--peligro" @click="borrarTodo">Sí, borrar</button>
          <button type="button" class="boton boton--suave" @click="confirmando = false">Cancelar</button>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.pendientes {
  display: grid;
  gap: 0.75rem;
  background: var(--color-acento-suave);
  border: 1px dashed var(--aglaia-dorado);
}

h2 {
  font-size: 1.05rem;
  font-weight: 700;
}

.texto {
  margin: 0;
  font-size: 0.9rem;
}

.texto--error {
  color: var(--color-negativo);
}

.acciones {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.boton {
  font: inherit;
  font-weight: 600;
  font-size: 0.9rem;
  min-height: 44px;
  padding: 0 1rem;
  border: none;
  border-radius: 10px;
  background: var(--color-primario);
  color: var(--aglaia-crema);
  cursor: pointer;
}

.boton:disabled {
  opacity: 0.7;
}

.boton--suave {
  background: var(--color-superficie);
  color: var(--color-primario);
  border: 1px solid var(--color-borde);
}

.boton--peligro {
  background: var(--color-negativo);
}

.boton:focus-visible,
.enlace:focus-visible {
  outline: 2px solid var(--color-acento);
  outline-offset: 2px;
}

textarea {
  width: 100%;
  font-family: ui-monospace, Menlo, monospace;
  font-size: 13px;
  padding: 0.6rem;
  border: 1px solid var(--color-borde);
  border-radius: 10px;
  background: var(--color-superficie);
  color: var(--color-texto);
}

.enlace {
  font: inherit;
  font-size: 0.85rem;
  background: none;
  border: none;
  padding: 0.5rem 0;
  color: var(--color-negativo);
  text-decoration: underline;
  cursor: pointer;
}

.confirmar p {
  margin: 0 0 0.5rem;
  font-size: 0.85rem;
}
</style>
