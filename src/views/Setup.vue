<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { store, addPlayer, removePlayer, startTournament, resetTournament } from '../store/tournament'

const router = useRouter()
const newPlayerName = ref('')
const errorMessage = ref('')

function handleAddPlayer() {
  if (!newPlayerName.value.trim()) {
    errorMessage.value = 'Inserisci un nome'
    return
  }
  
  const success = addPlayer(newPlayerName.value)
  if (success) {
    newPlayerName.value = ''
    errorMessage.value = ''
  } else {
    errorMessage.value = 'Nome già esistente'
  }
}

function handleKeyPress(e) {
  if (e.key === 'Enter') {
    handleAddPlayer()
  }
}

function handleStartTournament() {
  if (store.players.length < 2) {
    errorMessage.value = 'Servono almeno 2 giocatori'
    return
  }
  startTournament()
  router.push('/rounds')
}

function handleReset() {
  if (confirm('Sei sicuro di voler resettare il torneo?')) {
    resetTournament()
  }
}

function goToTournament() {
  router.push('/rounds')
}
</script>

<template>
  <div class="setup-page">
    <h1>⚔️ Torneo MTG Svizzero</h1>
    
    <!-- Se torneo già iniziato -->
    <div v-if="store.tournamentStarted" class="tournament-active">
      <p class="status">🎮 Torneo in corso - Round {{ store.currentRound }}</p>
      <div class="actions">
        <button @click="goToTournament" class="btn primary">
          Vai al Torneo
        </button>
        <button @click="handleReset" class="btn danger">
          Resetta Torneo
        </button>
      </div>
    </div>
    
    <!-- Setup nuovo torneo -->
    <div v-else class="setup-form">
      <div class="input-group">
        <input 
          v-model="newPlayerName"
          @keypress="handleKeyPress"
          type="text" 
          placeholder="Nome giocatore..."
          class="player-input"
          autofocus
        />
        <button @click="handleAddPlayer" class="btn primary">
          Aggiungi
        </button>
      </div>
      
      <p v-if="errorMessage" class="error">{{ errorMessage }}</p>
      
      <div v-if="store.players.length > 0" class="players-list">
        <h2>Giocatori ({{ store.players.length }})</h2>
        <ul>
          <li v-for="player in store.players" :key="player.id">
            <span>{{ player.name }}</span>
            <button @click="removePlayer(player.id)" class="btn-remove">✕</button>
          </li>
        </ul>
        
        <button 
          @click="handleStartTournament" 
          class="btn primary start-btn"
          :disabled="store.players.length < 2"
        >
          🏁 Inizia Torneo
        </button>
      </div>
      
      <p v-else class="hint">Aggiungi almeno 2 giocatori per iniziare</p>
    </div>
  </div>
</template>

<style scoped>
.setup-page {
  max-width: 500px;
  margin: 0 auto;
}

h1 {
  text-align: center;
  margin-bottom: 2rem;
  font-size: 1.8rem;
}

.tournament-active {
  text-align: center;
}

.status {
  font-size: 1.2rem;
  margin-bottom: 1.5rem;
  padding: 1rem;
  background: var(--surface);
  border-radius: 8px;
}

.actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
  flex-wrap: wrap;
}

.setup-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.input-group {
  display: flex;
  gap: 0.5rem;
}

.player-input {
  flex: 1;
  padding: 0.8rem 1rem;
  border: 2px solid var(--border);
  border-radius: 8px;
  font-size: 1rem;
  background: var(--surface);
  color: var(--text);
  transition: border-color 0.2s;
}

.player-input:focus {
  outline: none;
  border-color: var(--primary);
}

.error {
  color: var(--danger);
  font-size: 0.9rem;
  margin: 0;
}

.hint {
  text-align: center;
  color: var(--text-muted);
  font-style: italic;
}

.players-list h2 {
  font-size: 1.1rem;
  margin-bottom: 0.5rem;
}

.players-list ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.players-list li {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.7rem 1rem;
  background: var(--surface);
  border-radius: 6px;
  margin-bottom: 0.5rem;
}

.btn-remove {
  background: none;
  border: none;
  color: var(--danger);
  cursor: pointer;
  font-size: 1.1rem;
  padding: 0.2rem 0.5rem;
  border-radius: 4px;
  transition: background 0.2s;
}

.btn-remove:hover {
  background: rgba(220, 53, 69, 0.1);
}

.start-btn {
  margin-top: 1rem;
  width: 100%;
  padding: 1rem;
  font-size: 1.1rem;
}
</style>

