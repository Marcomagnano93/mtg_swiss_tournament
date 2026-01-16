<script setup>
import { useRoute } from 'vue-router'
import { store } from './store/tournament'

const route = useRoute()
</script>

<template>
  <div class="app">
    <nav class="nav">
      <router-link to="/" class="nav-link" :class="{ active: route.path === '/' }">
        Setup
      </router-link>
      <router-link 
        to="/standings" 
        class="nav-link" 
        :class="{ active: route.path === '/standings', disabled: !store.tournamentStarted }"
      >
        Classifica
      </router-link>
      <router-link 
        to="/rounds" 
        class="nav-link"
        :class="{ active: route.path === '/rounds', disabled: !store.tournamentStarted }"
      >
        Match
      </router-link>
    </nav>
    
    <main class="main">
      <router-view />
    </main>
  </div>
</template>

<style scoped>
.app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.nav {
  display: flex;
  justify-content: center;
  gap: 0.5rem;
  padding: 1rem;
  background: var(--surface);
  border-bottom: 1px solid var(--border);
}

.nav-link {
  padding: 0.6rem 1.2rem;
  border-radius: 6px;
  text-decoration: none;
  color: var(--text);
  font-weight: 500;
  transition: all 0.2s;
}

.nav-link:hover:not(.disabled) {
  background: var(--surface-alt);
}

.nav-link.active {
  background: var(--primary);
  color: white;
}

.nav-link.disabled {
  opacity: 0.4;
  pointer-events: none;
}

.main {
  flex: 1;
  padding: 1.5rem 1rem;
}
</style>
