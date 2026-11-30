<script setup>
import { ref, onMounted, computed } from 'vue'
import axios from 'axios'
import OrderFooter from './OrderFooter.vue'

const pizze = ref([])
const greska = ref('')

async function fetchPizze() {
  try {
    const response = await axios.get('http://localhost:3000/pizze')
    pizze.value = response.data
    console.log('Dohvaćene pizze:', pizze.value)
  } catch (error) {
    console.error('Greška pri dohvaćanju pizza:', error)
    greska.value = 'Nije moguće dohvatiti pizze s poslužitelja.'
  }
}

onMounted(() => {
  fetchPizze()
})

const odabrana_pizza = ref(null)

const kosarica = ref([])

function dodajUKosaricu(stavka) {
  const postojeca = kosarica.value.find(
    p => p.naziv === stavka.naziv && p.velicina === stavka.velicina
  )

  if (postojeca) {
    postojeca.kolicina += stavka.kolicina
    postojeca.cijena += stavka.cijena
  } else {
    kosarica.value.push({ ...stavka })
  }

  odabrana_pizza.value = null
}


function obrisiIzKosarice(index) {
  kosarica.value.splice(index, 1)
}

const ukupnoKosarica = computed(() => {
  return kosarica.value.reduce((zbroj, stavka) => {
    return zbroj + stavka.cijena
  }, 0)
})


function odaberiPizzu(pizza) {
  odabrana_pizza.value = pizza
}
</script>

<template>
  <div class="min-h-screen bg-orange-50 p-8">
    <h1 class="text-3xl font-bold text-center text-orange-600 mb-8">
      Naša pizzerija
    </h1>

    <p v-if="greska" class="text-red-600 text-center mb-5">
      {{ greska }}
    </p>

    <div class="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto">
      <div v-for="pizza in pizze" :key="pizza.id" @click="odaberiPizzu(pizza)" :class="[
    'bg-white rounded-xl shadow-lg overflow-hidden cursor-pointer transition-all duration-200', odabrana_pizza?.id === pizza.id ? 'ring-4 ring-orange-400 scale-[1.02]' : 'hover:shadow-xl' ]">
        <img
          src="https://www.freeiconspng.com/uploads/pizza-png-1.png"
          :alt="pizza.naziv"
          class="w-full h-48 object-contain p-4"
        />

        <div class="p-6">
          <h2 class="text-xl font-bold text-orange-500 mb-3">
            {{ pizza.naziv }}
          </h2>

          <p class="text-gray-600 mb-4">
            {{ pizza.sastojci.join(', ') }}
          </p>

          <div class="space-y-2 text-gray-700">
            <div class="flex justify-between">
              <span>Mala</span>
              <span>{{ pizza.cijene.mala }} €</span>
            </div>

            <div class="flex justify-between">
              <span>Srednja</span>
              <span>{{ pizza.cijene.srednja }} €</span>
            </div>

            <div class="flex justify-between">
              <span>Jumbo</span>
              <span>{{ pizza.cijene.jumbo }} €</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>


<div
  v-if="kosarica.length > 0"
  class="max-w-6xl mx-auto bg-white p-6 rounded-xl shadow-lg my-6"
>
  <h2 class="text-2xl font-bold text-orange-600 mb-4">
    🛒 Moja košarica
  </h2>

  <div
    v-for="(stavka, index) in kosarica"
    :key="`${stavka.naziv}-${stavka.velicina}`"
    class="flex items-center justify-between gap-4 border-b py-3"
  >
    <span>
      {{ stavka.naziv }} – {{ stavka.velicina }}
      ({{ stavka.kolicina }} kom.)
    </span>

    <div class="flex items-center gap-4">
      <span class="font-bold">
        {{ stavka.cijena.toFixed(2) }} €
      </span>

      <button
        @click="obrisiIzKosarice(index)"
        class="bg-red-500 hover:bg-red-600 text-white px-3 py-2 rounded-lg cursor-pointer"
      >
        Obriši
      </button>
    </div>
  </div>

  <div class="flex justify-between items-center mt-5">
    <span class="text-xl font-bold">Ukupno:</span>

    <span class="text-2xl font-bold text-orange-600">
      {{ ukupnoKosarica.toFixed(2) }} €
    </span>
  </div>
</div>


  <OrderFooter v-if="odabrana_pizza" :odabrana-pizza="odabrana_pizza"
  @close="odabrana_pizza = null"
  @dodaj-u-kosaricu="dodajUKosaricu"/>

</template>


