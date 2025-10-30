import {createRouter, createWebHistory} from 'vue-router'

import Games from "./views/Games.vue";
import Listen from "./views/games/Listen.vue";
import FlashCards from "./views/games/FlashCards.vue";
import Words from "./views/Words.vue";

const routes = [
    { path: '/', component: Games },
    { path: '/listen', component: Listen },
    { path: '/flashcards', component: FlashCards },
    { path: '/words', component: Words },
]

const router = createRouter({
    history: createWebHistory(),
    routes,
})

export default router