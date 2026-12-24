<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Movimiento, TipoMovimiento } from '../types'
import { infoTipos } from '../lib/tipos'
import { agregarLocal, borrarLocal, editarLocal } from '../lib/locales'
import { hoyTexto } from '../lib/fechas-hoy'
import { dinero } from '../lib/formato'

const props = defineProps<{ editando?: Movimiento | null }>()
const emit = defineEmits<{ guardado: [mensaje: string] }>()
const esEdicion = computed(() => !!props.editando)

const tipos: { valor: TipoMovimiento; ayuda: string }[] = [
  { valor: 'venta', ayuda: 'Lo que te pagó un cliente' },
  { valor: 'inversion_tarjeta', ayuda: 'Compra pagada con la tarjeta' },
  { valor: 'inversion_efectivo', ayuda: 'Compra pagada con las ganancias' },
  { valor: 'pago_tarjeta', ayuda: 'Pagaste la tarjeta con las ganancias' },
]

const tipo = ref<TipoMovimiento>(props.editando?.tipo ?? 'venta')
const monto = ref<number | null>(props.editando?.monto ?? null)
const fecha = ref(props.editando?.fecha ?? hoyTexto())
const descripcion = ref(props.editando?.descripcion ?? '')
const confirmandoBorrar = ref(false)
const mensaje = ref('')
const error = ref('')

const placeholder = computed(() => {
  switch (tipo.value) {
    case 'venta':
      return 'Ej.: 2 lip tint a clienta'
    case 'pago_tarjeta':
      return 'Ej.: pago del corte de diciembre'
    default:
      return 'Qué se compró o para qué se usó'
  }
})

function enviar() {
  error.value = ''
  mensaje.value = ''
  const valor = Number(monto.value)
  if (!valor || valor <= 0) {
    error.value = 'Escribe un monto mayor que cero.'
    return
  }
  if (!fecha.value) {
    error.value = 'Elige la fecha.'
    return
  }
  if (!descripcion.value.trim()) {
    error.value = 'Escribe una descripción.'
    return
  }
  const datos = {
    fecha: fecha.value,
    tipo: tipo.value,
    monto: valor,
    descripcion: descripcion.value.trim(),
  }
  const guardado = props.editando ? editarLocal(props.editando.id, datos) : agregarLocal(datos)
  const accion = props.editando ? 'Cambios guardados' : 'Guardado en este teléfono'
  mensaje.value = guardado
    ? `${accion}: ${infoTipos[tipo.value].etiqueta}, ${dinero(valor)}.`
    : 'Se aplicó, pero este navegador no deja guardarlo: se perderá al cerrar la página.'
  monto.value = null
  descripcion.value = ''
  emit('guardado', mensaje.value)
}

function eliminar() {
  if (!props.editando) return
  borrarLocal(props.editando.id)
  emit('guardado', `Movimiento eliminado: ${props.editando.descripcion}.`)
}
</script>

<template>
  <section class="formulario">
    <h2>{{ esEdicion ? 'Editar movimiento' : 'Registrar movimiento' }}</h2>
    <p class="ayuda">
      {{ esEdicion ? 'Corrige lo que necesites. Sigue guardado solo en este teléfono.' : 'Se guarda solo en este teléfono hasta que me lo pases por el chat.' }}
    </p>

    <form @submit.prevent="enviar">
      <fieldset class="tipos">
        <legend>Tipo</legend>
        <label v-for="t in tipos" :key="t.valor" class="tipo" :class="{ activo: tipo === t.valor }">
          <input :id="`tipo-${t.valor}`" v-model="tipo" type="radio" name="tipo" :value="t.valor" />
          <span class="tipo__nombre">{{ infoTipos[t.valor].etiqueta }}</span>
          <span class="tipo__ayuda">{{ t.ayuda }}</span>
        </label>
      </fieldset>

      <div class="fila">
        <label class="campo">
          <span>Monto</span>
          <input id="mov-monto" v-model.number="monto" type="number" inputmode="decimal" min="0" step="any" placeholder="0" />
        </label>
        <label class="campo">
          <span>Fecha</span>
          <input id="mov-fecha" v-model="fecha" type="date" />
        </label>
      </div>

      <label class="campo">
        <span>Descripción</span>
        <input id="mov-descripcion" v-model="descripcion" type="text" :placeholder="placeholder" maxlength="140" />
      </label>

      <p v-if="error" class="aviso aviso--error">{{ error }}</p>
      <p v-if="mensaje" class="aviso">{{ mensaje }}</p>

      <button type="submit" class="boton">{{ esEdicion ? 'Guardar cambios' : 'Guardar movimiento' }}</button>

      <div v-if="esEdicion" class="borrar">
        <button v-if="!confirmandoBorrar" type="button" class="borrar__enlace" @click="confirmandoBorrar = true">
          Eliminar este movimiento
        </button>
        <div v-else class="borrar__confirmar">
          <p>¿Eliminar este movimiento del teléfono?</p>
          <div class="borrar__acciones">
            <button type="button" class="borrar__si" @click="eliminar">Sí, eliminar</button>
            <button type="button" class="borrar__no" @click="confirmandoBorrar = false">Cancelar</button>
          </div>
        </div>
      </div>
    </form>
  </section>
</template>

<style scoped>
h2 {
  font-family: var(--fuente-titulos);
  font-size: 1.7rem;
  font-weight: 600;
  color: var(--color-primario);
}

.ayuda {
  margin: 0.25rem 0 1rem;
  font-size: 0.85rem;
  color: var(--color-texto-suave);
}

form {
  display: grid;
  gap: 0.9rem;
}

.tipos {
  border: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.5rem;
}

legend {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--color-texto-suave);
  margin-bottom: 0.4rem;
}

.tipo {
  position: relative;
  display: grid;
  gap: 0.15rem;
  padding: 0.7rem 0.75rem;
  border: 1px solid var(--color-borde);
  border-radius: 10px;
  background: var(--color-superficie);
  cursor: pointer;
  min-height: 44px;
}

.tipo input {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}

.tipo:focus-within {
  outline: 2px solid var(--color-acento);
  outline-offset: 1px;
}

.tipo.activo {
  border-color: var(--aglaia-dorado);
  background: var(--color-acento-suave);
  box-shadow: inset 0 0 0 1px var(--aglaia-dorado);
}

.tipo__nombre {
  font-size: 0.88rem;
  font-weight: 600;
  line-height: 1.25;
}

.tipo__ayuda {
  font-size: 0.75rem;
  color: var(--color-texto-suave);
  line-height: 1.3;
}

.fila {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;
}

.campo {
  display: grid;
  gap: 0.3rem;
}

.campo span {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--color-texto-suave);
}

.campo input {
  width: 100%;
  min-width: 0;
  font: inherit;
  font-size: 16px;
  padding: 0.7rem 0.8rem;
  border: 1px solid var(--color-borde);
  border-radius: 10px;
  background: var(--color-fondo);
  color: var(--color-texto);
  min-height: 44px;
}

.campo input:focus {
  outline: 2px solid var(--color-acento);
  outline-offset: 1px;
}

.boton {
  font: inherit;
  font-weight: 600;
  font-size: 1rem;
  min-height: 48px;
  border: none;
  border-radius: 14px;
  background: var(--color-primario);
  color: var(--aglaia-crema);
  cursor: pointer;
  box-shadow: inset 0 0 0 1px rgba(217, 185, 126, 0.5);
}

.boton:focus-visible {
  outline: 2px solid var(--color-acento);
  outline-offset: 2px;
}

.aviso {
  margin: 0;
  font-size: 0.85rem;
  color: var(--color-positivo);
}

.aviso--error {
  color: var(--color-negativo);
}
.borrar {
  text-align: center;
}

.borrar__enlace {
  border: none;
  background: none;
  color: var(--color-negativo);
  font-size: 0.88rem;
  font-weight: 600;
  min-height: 44px;
  text-decoration: underline;
  cursor: pointer;
}

.borrar__confirmar {
  display: grid;
  gap: 0.6rem;
  padding: 0.8rem;
  border-radius: 14px;
  background: var(--tipo-pago-fondo);
  font-size: 0.88rem;
}

.borrar__acciones {
  display: flex;
  justify-content: center;
  gap: 0.5rem;
}

.borrar__si,
.borrar__no {
  min-height: 44px;
  padding: 0 1rem;
  border-radius: 12px;
  font-weight: 700;
  font-size: 0.85rem;
  cursor: pointer;
}

.borrar__si {
  border: none;
  background: var(--color-negativo);
  color: #fff;
}

.borrar__no {
  border: 1px solid var(--color-borde);
  background: var(--color-superficie);
}
</style>
