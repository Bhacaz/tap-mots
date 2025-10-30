<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { onBeforeRouteLeave, useRouter } from 'vue-router';
import { Word } from '../../models/Word';
import Confetti from "../../components/Confetti.vue";

const router = useRouter();

// Configuration
const displayTime = ref(3);
const totalRounds = ref(3);
const configMode = ref(true);
const gameInProgress = ref(false);

// Game state
const words = ref<Word[]>([]);
const currentWordIndex = ref(0);
const currentRound = ref(0);
const shuffledWords = ref<Word[]>([]);
const showWord = ref(false);
const gameComplete = ref(false);

// Load words from localStorage
const storedItems = localStorage.getItem('words');
if (storedItems) {
  const parsedWords = JSON.parse(storedItems);
  words.value = parsedWords.map((wordText: string) => new Word(wordText));
}

// Computed progress
const progress = computed(() => {
  if (totalRounds.value === 0) return 0;
  const completedWords = currentRound.value * shuffledWords.value.length + currentWordIndex.value;
  const totalWords = totalRounds.value * shuffledWords.value.length;
  return (completedWords / totalWords) * 100;
});

const progressText = computed(() => {
  return `${currentRound.value}/${totalRounds.value}`;
});

// Shuffle array function
const shuffleArray = <T,>(array: T[]): T[] => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

// Start the game
const startGame = () => {
  if (words.value.length === 0) {
    router.push('/words');
    return;
  }
  
  configMode.value = false;
  gameInProgress.value = true;
  currentRound.value = 0;
  currentWordIndex.value = 0;
  gameComplete.value = false;
  startNewRound();
};

// Start a new round with shuffled words
const startNewRound = () => {
  shuffledWords.value = shuffleArray(words.value);
  currentWordIndex.value = 0;
  showCurrentWord();
};

// Show current word for configured time
const showCurrentWord = () => {
  if (currentWordIndex.value >= shuffledWords.value.length) {
    // Round complete
    currentRound.value++;
    if (currentRound.value >= totalRounds.value) {
      // Game complete
      gameComplete.value = true;
      gameInProgress.value = false;
    } else {
      // Start next round
      startNewRound();
    }
    return;
  }

  showWord.value = true;
  setTimeout(() => {
    showWord.value = false;
  }, displayTime.value * 1000);
};

// Handle spacebar press
const handleKeydown = (event: KeyboardEvent) => {
  if (!gameInProgress.value || configMode.value) return;
  
  if (event.code === 'Space') {
    event.preventDefault();
    if (!showWord.value && !gameComplete.value) {
      currentWordIndex.value++;
      showCurrentWord();
    }
  }
};

// Prevent navigation during game
const handleBeforeUnload = (event: BeforeUnloadEvent) => {
  if (gameInProgress.value) {
    event.preventDefault();
    event.returnValue = '';
  }
};

onBeforeRouteLeave((_to, _from, next) => {
  if (gameInProgress.value) {
    const answer = window.confirm('Voulez-vous vraiment quitter la partie en cours? Votre progression sera perdue.');
    if (answer) {
      next();
    } else {
      next(false);
    }
  } else {
    next();
  }
});

onMounted(() => {
  if (words.value.length === 0) {
    router.push('/words');
    return;
  }
  window.addEventListener('keydown', handleKeydown);
  window.addEventListener('beforeunload', handleBeforeUnload);
});

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown);
  window.removeEventListener('beforeunload', handleBeforeUnload);
});
</script>

<template>
  <div class="flex flex-col overflow-hidden" style="height: calc(100vh - 5rem);">
    <!-- Configuration Mode -->
    <div v-if="configMode" class="w-full max-w-md mt-12 mx-auto px-4">
      <h1 class="text-3xl font-bold text-center mb-8">Cartes Flash</h1>
      
      <div class="space-y-6">
        <div class="form-control">
          <label class="label">
            <span class="label-text font-semibold">Durée d'affichage (secondes)</span>
          </label>
          <input 
            v-model.number="displayTime" 
            type="number" 
            min="1" 
            max="10" 
            class="input input-bordered w-full"
          />
        </div>

        <div class="form-control">
          <label class="label">
            <span class="label-text font-semibold">Nombre de tours</span>
          </label>
          <input 
            v-model.number="totalRounds" 
            type="number" 
            min="1" 
            max="20" 
            class="input input-bordered w-full"
          />
        </div>

        <button @click="startGame" class="btn btn-primary w-full mt-8">
          Commencer
        </button>
      </div>
    </div>

    <!-- Game Mode -->
    <div v-else-if="!gameComplete" class="w-full flex flex-col items-center px-4 overflow-hidden" style="height: calc(100vh - 4rem);">
      <!-- Progress Bar -->
      <div class="w-full max-w-2xl pt-4 pb-4">
        <div class="flex justify-between mb-2">
          <span class="text-sm font-medium">Progression</span>
          <span class="text-sm font-medium">{{ progressText }}</span>
        </div>
        <div class="w-full bg-gray-200 rounded-full h-4">
          <div 
            class="bg-blue-500 h-4 rounded-full transition-all duration-300"
            :style="{ width: progress + '%' }"
          ></div>
        </div>
      </div>

      <!-- Word Display -->
      <div class="flex-1 flex items-center justify-center min-h-0">
        <div v-if="showWord" class="text-center">
          <p class="text-6xl font-bold">{{ shuffledWords[currentWordIndex].text }}</p>
        </div>
      </div>

      <!-- Bottom instruction text -->
      <div class="pb-4">
        <p v-if="!showWord" class="text-lg text-gray-500">Appuyez sur ESPACE pour le prochain mot</p>
      </div>
    </div>

    <!-- Completion Screen -->
    <div v-else class="w-full h-full flex flex-col items-center justify-center px-4">
      <h1 class="text-4xl font-bold text-center mb-8">Félicitations!</h1>
      <button @click="router.push('/')" class="btn btn-primary">
        Retour au menu
      </button>
    </div>

    <!-- Confetti -->
    <Confetti v-if="gameComplete" />
  </div>
</template>

<style scoped>
</style>
