<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();
const words = ref<string[]>([]);
const timeGoodAnswer = ref(5);

onMounted(() => {
  const storedItems = localStorage.getItem('words');
  if (storedItems) {
    words.value = JSON.parse(storedItems);
  }
  
  if (words.value.length === 0) {
    router.push('/words');
  }
});

const games = [
  {
    name: 'Écouter',
    description: 'Écoute le mot et tape-le',
    icon: 'bi-volume-up',
    route: '/listen',
    color: 'btn-primary',
    hasSettings: true
  },
  {
    name: 'Flashcards',
    description: 'Révise avec des cartes mémoire',
    icon: 'bi-card-text',
    route: '/flashcards',
    color: 'btn-secondary',
    disabled: true,
    hasSettings: false
  }
];
</script>

<template>
  <div class="max-w-4xl mx-auto p-4">
    <h1 class="text-3xl font-bold text-center mb-2">Choisir un jeu</h1>
    <p class="text-center text-base-content/70 mb-8">{{ words.length }} mot(s) dans ta liste</p>
    
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div v-for="(game, index) in games" :key="index" class="card bg-base-200 shadow-xl">
        <div class="card-body">
          <div class="flex items-center mb-2">
            <i :class="`bi ${game.icon} text-4xl mr-4`"></i>
            <h2 class="card-title">{{ game.name }}</h2>
          </div>
          <p class="text-base-content/70 mb-4">{{ game.description }}</p>
          
          <!-- Game Settings -->
          <div v-if="game.hasSettings && game.name === 'Écouter'" class="mb-4 p-3 bg-base-300 rounded-lg">
            <div class="flex items-center justify-between">
              <label :for="`setting-${index}`" class="text-sm">Bonnes réponses pour valider :</label>
              <input 
                :id="`setting-${index}`" 
                type="number" 
                min="1" 
                v-model="timeGoodAnswer" 
                class="input input-bordered input-sm w-20" 
              />
            </div>
          </div>
          
          <div class="card-actions justify-end">
            <RouterLink 
              v-if="!game.disabled" 
              :to="{ path: game.route, query: { timeGoodAnswer: timeGoodAnswer.toString() } }" 
              :class="`btn ${game.color}`"
            >
              Jouer <i class="bi bi-play ml-1"></i>
            </RouterLink>
            <button 
              v-else 
              class="btn btn-disabled" 
              disabled
            >
              Bientôt disponible
            </button>
          </div>
        </div>
      </div>
    </div>
    
    <div class="flex justify-center mt-8">
      <RouterLink to="/words" class="btn btn-ghost">
        <i class="bi bi-arrow-left mr-2"></i> Retour à la liste
      </RouterLink>
    </div>
  </div>
</template>

<style scoped>
/* Add your styles here */
</style>
