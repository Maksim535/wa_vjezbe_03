<script setup>
import { ref, computed, watch } from 'vue'

const props = defineProps({
  odabranaPizza: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['close', 'dodaj-u-kosaricu'])

const odabranaVelicina = ref('mala')
const kolicina = ref(1)

watch(() => props.odabranaPizza, () => {
  odabranaVelicina.value = 'mala'
  kolicina.value = 1
})

const ukupnaCijena = computed(() => {
  return (
    props.odabranaPizza.cijene[odabranaVelicina.value] *
    kolicina.value
  ).toFixed(2)
})

function dodajUKosaricu() {
  emit('dodaj-u-kosaricu', {
    naziv: props.odabranaPizza.naziv,
    velicina: odabranaVelicina.value,
    kolicina: kolicina.value,
    cijena: Number(ukupnaCijena.value)
  })
}
</script>

<template>
  <div class="fixed bottom-0 left-0 right-0 bg-slate-800 text-white p-5 shadow-2xl z-50">
    <div class="max-w-6xl mx-auto">
      <div class="flex justify-between items-center mb-4">
        <h2 class="text-xl font-bold text-orange-400">
          {{ odabranaPizza.naziv }}
        </h2>

        <button
          @click="emit('close')"
          class="text-2xl font-bold cursor-pointer"
        >
          ×
        </button>
      </div>

      <div class="flex flex-wrap gap-6 items-center justify-between">
        <div class="flex gap-2">
          <button
            v-for="(cijena, velicina) in odabranaPizza.cijene"
            :key="velicina"
            @click="odabranaVelicina = velicina"
            :class="[
              'px-4 py-2 rounded-lg cursor-pointer',
              odabranaVelicina === velicina
                ? 'bg-orange-500 text-white'
                : 'bg-slate-600'
            ]"
          >
            {{ velicina }} – {{ cijena }} €
          </button>
        </div>

        <div class="flex items-center gap-3">
          <button
            @click="kolicina = Math.max(1, kolicina - 1)"
            class="bg-orange-500 px-3 py-1 rounded-lg cursor-pointer"
          >
            −
          </button>

          <span class="font-bold">{{ kolicina }}</span>

          <button
            @click="kolicina++"
            class="bg-orange-500 px-3 py-1 rounded-lg cursor-pointer"
          >
            +
          </button>
        </div>

        <div class="font-bold text-orange-400">
          Ukupno: {{ ukupnaCijena }} €
        </div>

        <button
          @click="dodajUKosaricu"
          class="bg-green-600 hover:bg-green-700 px-5 py-3 rounded-lg font-bold cursor-pointer"
        >
          + Dodaj u košaricu
        </button>
      </div>
    </div>
  </div>
</template>
