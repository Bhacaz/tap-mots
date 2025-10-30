<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { onBeforeRouteLeave, useRouter } from 'vue-router';
import { Word } from '../../models/Word';
import Confetti from "../../components/Confetti.vue";

const router = useRouter();

// Configuration
const timeGoodAnswer = ref(5);
const configMode = ref(true);
const gameInProgress = ref(false);

// Game state
const words = ref<Word[]>([]);
const currentWord = ref<Word | null>(null);
const inputValue = ref('');
const inputRef = ref<HTMLInputElement | null>(null);
const inputBorderColor = ref('');
const showWrongWord = ref<string | null>(null);
const showWrongInput = ref<string | null>(null);
const waitingForNextWord = ref(false);

// Load words from localStorage
const storedItems = localStorage.getItem('words');
if (storedItems) {
  const parsedWords = JSON.parse(storedItems);
  words.value = parsedWords.map((wordText: string) => new Word(wordText));
}

const handleBeforeUnload = (event: BeforeUnloadEvent) => {
  if (gameInProgress.value) {
    event.preventDefault();
    event.returnValue = '';
  }
};

// Guard for Vue Router navigation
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

// Start the game
const startGame = () => {
  if (words.value.length === 0) {
    router.push('/words');
    return;
  }
  
  configMode.value = false;
  focusInput();
  setRandomCurrentWord();
};

onMounted(() => {
  if (words.value.length === 0) {
    router.push('/words');
    return;
  }
  window.addEventListener('beforeunload', handleBeforeUnload);
});

onUnmounted(() => {
  window.removeEventListener('beforeunload', handleBeforeUnload);
});

const focusInput = () => {
  if (inputRef.value) {
    inputRef.value.focus();
  }
};

const speakCurrentWord = () => {
  if (currentWord.value) {
    const msg = new SpeechSynthesisUtterance();
    msg.text = currentWord.value.text;
    msg.lang = 'fr-CA';
    msg.rate = 0.7;
    window.speechSynthesis.speak(msg);
    focusInput();
  }
};

const setRandomCurrentWord = () => {
  const availableWords = words.value.filter(word => !word.completed(timeGoodAnswer.value));
  if (availableWords.length > 0) {
    const i = Math.floor(Math.random() * availableWords.length);
    currentWord.value = availableWords[i];
    speakCurrentWord();
    gameInProgress.value = true;
  } else {
    currentWord.value = null;
    gameInProgress.value = false;
  }
};

const handleKeydown = (event: KeyboardEvent) => {
  if (!gameInProgress.value || configMode.value) return;
  
  if (event.key === 'Enter' && currentWord.value) {
    if (inputValue.value === '') { return; }
    
    if (waitingForNextWord.value) {
      // User pressed Enter to continue after error
      inputBorderColor.value = '';
      showWrongWord.value = null;
      showWrongInput.value = null;
      waitingForNextWord.value = false;
      inputValue.value = '';
      setRandomCurrentWord();
      return;
    }
    
    if (inputValue.value.trim().toLowerCase() === currentWord.value.text.trim().toLowerCase()) {
      inputBorderColor.value = 'focus:border-green-500';
      currentWord.value.increaseProgress();
      inputValue.value = '';
      setRandomCurrentWord();
      
      // Clear border after a short time for correct answers
      setTimeout(() => {
        inputBorderColor.value = '';
      }, 2000);
    } else {
      inputBorderColor.value = 'focus:border-red-500';
      showWrongWord.value = currentWord.value.text;
      showWrongInput.value = inputValue.value;
      waitingForNextWord.value = true;
    }
  }
};
</script>

<template>
  <div class="p-4 flex flex-col items-center">
    <!-- Configuration Mode -->
    <div v-if="configMode" class="w-full max-w-md mt-12">
      <h1 class="text-3xl font-bold text-center mb-8">Écouter</h1>
      
      <div class="space-y-6">
        <div class="form-control">
          <label class="label">
            <span class="label-text font-semibold">Bonnes réponses pour valider</span>
          </label>
          <input 
            v-model.number="timeGoodAnswer" 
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
    <div v-else class="w-full">
      <div class="w-lg max-w-2xl mx-auto">
        <div class="flex pt-8">
          <input
              v-model="inputValue"
              @keydown="handleKeydown"
              :class="`input input-bordered w-full mb-4 ${inputBorderColor}`"
              ref="inputRef"
          />
          <button @click="speakCurrentWord" class="btn btn-primary ml-2">
            <i class="bi bi-volume-up text-2xl"></i>
          </button>
        </div>
      </div>
      <div class="h-28">
          <div v-if="showWrongWord && showWrongInput" class="text-center p-3 px-8 bg-base-200 rounded-lg shadow-sm">
            <p class="text-red-500 font-bold">{{ showWrongInput }}</p>
            <p class="text-green-500 font-bold">{{ showWrongWord }}</p>
            <p class="text-sm text-base-content mt-2">Appuyer ↵ pour continuer</p>
          </div>
        </div>
      <div class="flex justify-evenly w-full">
        <div v-for="(word, index) in words" :key="index" >
          <div class="w-16 h-48 border rounded-md border-gray-300 relative">
            <div :style="{ height: word.completionPercentage(timeGoodAnswer) + '%' }"
       :class="word.completed(timeGoodAnswer) ? 'bg-emerald-300 border-white' : 'bg-blue-400'"
       class="w-full rounded-md absolute bottom-0 progress-bar"></div>
          </div>
          <p v-if="word.completed(timeGoodAnswer)" class="pt-2 text-center">{{ word.text }}</p>
        </div>
      </div>
      <Confetti v-if="words.length > 0 && words.filter(word => word.completed(timeGoodAnswer)).length === words.length" />
    </div>
  </div>
</template>

<style scoped>
.progress-bar {
  transition: height 800ms ease-out;
}
</style>
