<script setup lang="ts">
import { ref } from 'vue'
import { conectado, refrescar, ultimaLectura } from '../lib/almacen'
import { guardarToken, olvidarToken, repo, token } from '../lib/github'

const emit = defineEmits<{ aviso: [texto: string] }>()

const abierto = ref(false)
const nuevo = ref('')
const trabajando = ref(false)
const error = ref('')
const confirmandoOlvido = ref(false)

async function conectar() {
  error.value = ''
  const valor = nuevo.value.trim()
  if (!valor) {
    error.value = 'Pega la llave que creaste en GitHub.'
    return
  }
  const anterior = token.value
  guardarToken(valor)
  trabajando.value = true
  try {
    await refrescar()
    nuevo.value = ''
    abierto.value = false
    emit('aviso', 'Conectado: ahora todo se guarda directo en el sitio.')
  } catch (e) {
    if (anterior) guardarToken(anterior)
    else olvidarToken()
    error.value = e instanceof Error ? e.message : 'No se pudo conectar.'
  } finally {
    trabajando.value = false
  }
}

async function actualizar() {
  trabajando.value = true
  error.value = ''
  try {
    await refrescar()
    emit('aviso', 'Datos actualizados desde GitHub.')
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'No se pudo actualizar.'
  } finally {
    trabajando.value = false
  }
}

function olvidar() {
  olvidarToken()
  confirmandoOlvido.value = false
  emit('aviso', 'Llave borrada de este teléfono.')
}
</script>

<template>
  <section class="tarjeta conexion">
    <div class="conexion__cabeza">
      <div>
        <h2 class="titulo-seccion">Conexión con GitHub</h2>
        <p class="subtitulo">
          <span class="punto" :class="{ 'punto--on': conectado }"></span>
          {{ conectado ? 'Conectado: lo que registras se guarda directo en el sitio' : 'Sin conectar: lo que registras queda en este teléfono' }}
        </p>
        <p v-if="conectado && ultimaLectura" class="subtitulo">
          Datos leídos a las {{ ultimaLectura.toLocaleTimeString('es-CR', { hour: 'numeric', minute: '2-digit' }) }}
        </p>
      </div>
    </div>

    <template v-if="conectado">
      <div class="acciones">
        <button type="button" class="boton boton--suave" :disabled="trabajando" @click="actualizar">
          {{ trabajando ? 'Actualizando…' : 'Actualizar datos' }}
        </button>
        <button v-if="!confirmandoOlvido" type="button" class="boton boton--suave" @click="confirmandoOlvido = true">
          Olvidar llave
        </button>
        <template v-else>
          <button type="button" class="boton boton--peligro" @click="olvidar">Sí, olvidarla</button>
          <button type="button" class="boton boton--suave" @click="confirmandoOlvido = false">Cancelar</button>
        </template>
      </div>
    </template>

    <template v-else>
      <button v-if="!abierto" type="button" class="boton" @click="abierto = true">Conectar con una llave</button>
      <form v-else class="form" autocomplete="off" @submit.prevent="conectar">
        <p class="texto">
          Pega aquí la llave de GitHub con acceso solo al repo {{ repo.nombre }}. Se guarda únicamente en este teléfono.
        </p>
        <input
          id="github-token"
          v-model="nuevo"
          type="password"
          autocomplete="off"
          autocapitalize="off"
          spellcheck="false"
          placeholder="github_pat_…"
          aria-label="Llave de GitHub"
        />
        <div class="acciones">
          <button type="submit" class="boton" :disabled="trabajando">{{ trabajando ? 'Revisando…' : 'Guardar llave' }}</button>
          <button type="button" class="boton boton--suave" @click="abierto = false">Cancelar</button>
        </div>
      </form>
    </template>

    <p v-if="error" class="error">{{ error }}</p>
  </section>
</template>

<style scoped>
.conexion {
  display: grid;
  gap: 0.8rem;
}

.subtitulo {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  margin-top: 0.2rem;
}

.punto {
  flex: none;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--color-borde);
}

.punto--on {
  background: var(--color-positivo);
}

.form {
  display: grid;
  gap: 0.6rem;
}

.texto {
  font-size: 0.82rem;
  color: var(--color-texto-suave);
}

input {
  width: 100%;
  font: inherit;
  font-size: 16px;
  min-height: 44px;
  padding: 0 0.85rem;
  border: 1px solid var(--color-borde);
  border-radius: 12px;
  background: var(--color-fondo);
  color: var(--color-texto);
}

.acciones {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.boton {
  min-height: 44px;
  padding: 0 1rem;
  border: none;
  border-radius: 12px;
  background: var(--aglaia-ciruela);
  color: var(--aglaia-crema);
  font-weight: 700;
  font-size: 0.88rem;
  cursor: pointer;
}

.boton:disabled {
  opacity: 0.7;
}

.boton--suave {
  background: var(--color-fondo);
  color: var(--aglaia-ciruela);
  border: 1px solid var(--color-borde);
}

.boton--peligro {
  background: var(--color-negativo);
  color: #fff;
}

.error {
  font-size: 0.85rem;
  color: var(--color-negativo);
}
</style>
