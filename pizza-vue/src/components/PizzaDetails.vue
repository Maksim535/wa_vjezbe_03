<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import axios from 'axios'

const route = useRoute()
const pizza = ref(null)
const greska = ref('')
const ucitavanje = ref(true)

async function dohvatiPizzu() {
  ucitavanje.value = true
  greska.value = ''
  pizza.value = null

  try {
    const response = await axios.get(
      `http://localhost:3000/pizze/${encodeURIComponent(route.params.naziv)}`
    )
    pizza.value = response.data
  } catch (error) {
    greska.value =
      error.response?.data?.message ||
      'Nije moguće dohvatiti podatke o pizzi.'
  } finally {
    ucitavanje.value = false
  }
}

onMounted(dohvatiPizzu)
watch(() => route.params.naziv, dohvatiPizzu)
</script>

<template>
  <div class="min-h-screen bg-orange-50 p-8">
  <div class="max-w-3xl mx-auto">
      <RouterLink to="/" class="inline-block mb-6 bg-slate-800 text-white px-5 py-3 rounded-lg">
        ← Natrag na popis
      </RouterLink>

      <p v-if="ucitavanje">Učitavanje pizze...</p>
      <p v-else-if="greska" class="text-red-600">
        {{ greska }}
      </p>

      <div v-else-if="pizza" class="bg-white rounded-xl shadow-lg p-8">
        <h1 class="text-3xl font-bold text-orange-600 mb-5">
          {{ pizza.naziv }}
        </h1>

        <img src="https://www.freeiconspng.com/uploads/pizza-png-1.png"
        :alt="pizza.naziv"
        class="w-64 h-48 object-contain mx-auto"/>

        <h2 class="text-xl font-bold mt-6 mb-2">Sastojci</h2>

        <p>{{ pizza.sastojci.join(', ') }}</p>

        <h2 class="text-xl font-bold mt-6 mb-3">Cijene</h2>
        <div v-for="(cijena, velicina) in pizza.cijene":key="velicina"
        class="flex justify-between border-b py-2">
          <span class="capitalize">{{ velicina }}</span>
        <span>{{ cijena.toFixed(2) }} €</span>
        </div>
    </div>
    </div>
  </div>
</template>
