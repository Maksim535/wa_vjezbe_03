<script setup>
import { ref, onMounted, computed } from 'vue'
import axios from 'axios'
import OrderFooter from './OrderFooter.vue'
import { RouterLink } from 'vue-router'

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

const podaciDostava = ref({
  prezime: '',
  adresa: '',
  telefon: ''
})

const greskaDostava = ref('')

function provjeriDostavu() {
  greskaDostava.value = ''

  if (
    !podaciDostava.value.prezime.trim() ||
    !podaciDostava.value.adresa.trim() ||
    !podaciDostava.value.telefon.trim()
  ) {
    greskaDostava.value = 'Molimo unesite sve podatke za dostavu.'
    return false
  }

  if (!/^\+?[0-9\s-]{6,20}$/.test(podaciDostava.value.telefon.trim())) {
    greskaDostava.value = 'Unesite ispravan broj telefona.'
    return false
  }

  return true
}

const statusNarudzbe = ref('')
const slanjeNarudzbe = ref(false)

async function posaljiNarudzbu() {
  statusNarudzbe.value = ''

  if (!provjeriDostavu()) return

  if (kosarica.value.length === 0) {
    statusNarudzbe.value = 'Košarica je prazna.'
    return
  }

  const narudzba = {
    narucene_pizze: kosarica.value.map(stavka => ({
      naziv: stavka.naziv,
      velicina: stavka.velicina,
      kolicina: stavka.kolicina
    })),
    podaci_dostava: {
      prezime: podaciDostava.value.prezime.trim(),
      adresa: podaciDostava.value.adresa.trim(),
      telefon: podaciDostava.value.telefon.trim()
    }
  }

  slanjeNarudzbe.value = true

  try {
    const response = await axios.post(
      'http://localhost:3000/narudzbe',
      narudzba
    )

    statusNarudzbe.value = response.data.message

    kosarica.value = []
    podaciDostava.value = {
      prezime: '',
      adresa: '',
      telefon: ''
    }
  } catch (error) {
    statusNarudzbe.value =
      error.response?.data?.message ||
      'Došlo je do pogreške pri slanju narudžbe.'
  } finally {
    slanjeNarudzbe.value = false
  }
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
      <div v-for="pizza in pizze" :key="pizza.id"
      @click="odaberiPizzu(pizza)" :class="['bg-white rounded-xl shadow-lg overflow-hidden cursor-pointer transition-all duration-200', odabrana_pizza?.id === pizza.id
          ? 'ring-4 ring-orange-400 scale-[1.02]' : 'hover:shadow-xl']">
 <img src="https://www.freeiconspng.com/uploads/pizza-png-1.png"
        :alt="pizza.naziv"
        class="w-full h-48 object-contain p-4"/>

        <div class="p-6">
          <h2 class="text-xl font-bold text-orange-500 mb-3">
            {{ pizza.naziv }}
          </h2>

        <RouterLink :to="`/pizze/${encodeURIComponent(pizza.naziv)}`"
        @click.stop
        class="inline-block mb-3 text-blue-600 hover:underline font-medium">
            Pogledaj detalje →
        </RouterLink>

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

  <div v-if="kosarica.length > 0"
  class="max-w-6xl mx-auto bg-white p-6 rounded-xl shadow-lg my-6">
    <h2 class="text-2xl font-bold text-orange-600 mb-4">
      🛒 Moja košarica
    </h2>

    <div v-for="(stavka, index) in kosarica"
    :key="`${stavka.naziv}-${stavka.velicina}`"
    class="flex items-center justify-between gap-4 border-b py-3">
      <span>
        {{ stavka.naziv }} – {{ stavka.velicina }}
        ({{ stavka.kolicina }} kom.)
      </span>

      <div class="flex items-center gap-4">
        <span class="font-bold">
          {{ stavka.cijena.toFixed(2) }} €
        </span>

        <button @click="obrisiIzKosarice(index)"
        class="bg-red-500 hover:bg-red-600 text-white px-3 py-2 rounded-lg cursor-pointer">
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

    <form @submit.prevent="posaljiNarudzbu"
    class="mt-8 border-t pt-6 space-y-4">
      <h3 class="text-xl font-bold text-orange-600">
        Podaci za dostavu
      </h3>

      <div>
        <label class="block mb-1 font-medium">Prezime</label>
        <input v-model="podaciDostava.prezime"
        type="text"
        placeholder="Unesite prezime"
        class="w-full border rounded-lg p-3"/>
      </div>

      <div>
        <label class="block mb-1 font-medium">Adresa</label>
        <input v-model="podaciDostava.adresa"
        type="text"
        placeholder="Ulica, kućni broj i grad"
        class="w-full border rounded-lg p-3"/>
      </div>

      <div>
        <label class="block mb-1 font-medium">Broj telefona</label>
        <input v-model="podaciDostava.telefon"
        type="tel"
        placeholder="0911234567"
        class="w-full border rounded-lg p-3"/>
      </div>

      <p v-if="greskaDostava" class="text-red-600 font-medium">
        {{ greskaDostava }}
      </p>

      <button type="submit" :disabled="slanjeNarudzbe"
      class="bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white px-6 py-3 rounded-lg font-bold cursor-pointer">
        {{ slanjeNarudzbe ? 'Slanje...' : 'Pošalji narudžbu' }}
      </button>
    </form>
  </div>

  <div v-if="statusNarudzbe" class="max-w-6xl mx-auto my-6 p-5 bg-blue-100 text-blue-900 rounded-xl border border-blue-300"
  role="status">
    {{ statusNarudzbe }}
  </div>

  <OrderFooter v-if="odabrana_pizza" :odabrana-pizza="odabrana_pizza"
  @close="odabrana_pizza = null"
  @dodaj-u-kosaricu="dodajUKosaricu"/>
</template>
