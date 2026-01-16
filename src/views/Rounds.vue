<script setup>
import { computed } from 'vue'
import { store, getPlayerById, submitMatchResult, generateNextRound, canGenerateNextRound } from '../store/tournament'

const currentRoundData = computed(() => {
  if (store.rounds.length === 0) return null
  return store.rounds[store.rounds.length - 1]
})

const currentRoundIndex = computed(() => store.rounds.length - 1)

function getPlayerName(id) {
  if (!id) return 'BYE'
  const player = getPlayerById(id)
  return player ? player.name : 'Sconosciuto'
}

function getPlayerPoints(id) {
  if (!id) return 0
  const player = getPlayerById(id)
  return player ? player.points : 0
}

function isP1Winner(result) {
  return result === 'p1_3_0' || result === 'p1_2_1'
}

function isP2Winner(result) {
  return result === 'p2_3_0' || result === 'p2_2_1'
}

function handleResult(matchId, result) {
  submitMatchResult(currentRoundIndex.value, matchId, result)
}

function handleNextRound() {
  generateNextRound()
}

const canAdvance = computed(() => canGenerateNextRound())
</script>

<template>
  <div class="rounds-page">
    <h1>🎯 Round {{ store.currentRound }}</h1>
    
    <div v-if="!store.tournamentStarted" class="not-started">
      <p>Il torneo non è ancora iniziato</p>
      <router-link to="/" class="btn primary">Vai al Setup</router-link>
    </div>
    
    <div v-else-if="currentRoundData" class="matches">
      <div 
        v-for="match in currentRoundData.matches" 
        :key="match.id" 
        class="match-card"
        :class="{ completed: match.result, bye: match.player2Id === null }"
      >
        <!-- BYE Match -->
        <div v-if="match.player2Id === null" class="bye-match">
          <span class="player-name">{{ getPlayerName(match.player1Id) }}</span>
          <span class="bye-badge">BYE (+3 punti)</span>
        </div>
        
        <!-- Normal Match -->
        <div v-else class="normal-match">
          <div class="players">
            <div class="player" :class="{ winner: isP1Winner(match.result) }">
              <span class="player-name">{{ getPlayerName(match.player1Id) }}</span>
              <span class="player-pts">{{ getPlayerPoints(match.player1Id) }} pts</span>
            </div>
            <span class="vs">VS</span>
            <div class="player" :class="{ winner: isP2Winner(match.result) }">
              <span class="player-name">{{ getPlayerName(match.player2Id) }}</span>
              <span class="player-pts">{{ getPlayerPoints(match.player2Id) }} pts</span>
            </div>
          </div>
          
          <div class="result-section">
            <div class="result-row">
              <button 
                @click="handleResult(match.id, 'p1_3_0')"
                class="btn-result win"
                :class="{ active: match.result === 'p1_3_0' }"
              >
                2-0
              </button>
              <button 
                @click="handleResult(match.id, 'p1_2_1')"
                class="btn-result win"
                :class="{ active: match.result === 'p1_2_1' }"
              >
                2-1
              </button>
              <button 
                @click="handleResult(match.id, 'draw')"
                class="btn-result draw"
                :class="{ active: match.result === 'draw' }"
              >
                1-1
              </button>
              <button 
                @click="handleResult(match.id, 'p2_2_1')"
                class="btn-result lose"
                :class="{ active: match.result === 'p2_2_1' }"
              >
                1-2
              </button>
              <button 
                @click="handleResult(match.id, 'p2_3_0')"
                class="btn-result lose"
                :class="{ active: match.result === 'p2_3_0' }"
              >
                0-2
              </button>
            </div>
            <div class="result-labels">
              <span class="label-p1">← vince {{ getPlayerName(match.player1Id).split(' ')[0] }}</span>
              <span class="label-p2">vince {{ getPlayerName(match.player2Id).split(' ')[0] }} →</span>
            </div>
          </div>
        </div>
      </div>
      
      <div class="round-actions">
        <button 
          v-if="canAdvance"
          @click="handleNextRound"
          class="btn primary next-round"
        >
          ➡️ Round {{ store.currentRound + 1 }}
        </button>
        <p v-else class="pending-msg">
          Completa tutti i match per passare al round successivo
        </p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.rounds-page {
  max-width: 600px;
  margin: 0 auto;
}

h1 {
  text-align: center;
  margin-bottom: 1.5rem;
}

.not-started {
  text-align: center;
  padding: 2rem;
}

.not-started p {
  margin-bottom: 1rem;
  color: var(--text-muted);
}

.matches {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.match-card {
  background: var(--surface);
  border-radius: 10px;
  padding: 1.2rem;
  border: 2px solid var(--border);
  transition: border-color 0.2s;
}

.match-card.completed {
  border-color: var(--success);
}

.match-card.bye {
  opacity: 0.7;
}

.bye-match {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.bye-badge {
  background: var(--primary);
  color: white;
  padding: 0.3rem 0.8rem;
  border-radius: 20px;
  font-size: 0.85rem;
}

.normal-match {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.players {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.player {
  flex: 1;
  text-align: center;
  padding: 0.5rem;
  border-radius: 6px;
  transition: background 0.2s;
}

.player.winner {
  background: rgba(40, 167, 69, 0.15);
}

.player-name {
  display: block;
  font-weight: 600;
  font-size: 1.05rem;
}

.player-pts {
  display: block;
  font-size: 0.8rem;
  color: var(--text-muted);
  margin-top: 0.2rem;
}

.vs {
  font-weight: 700;
  color: var(--text-muted);
  font-size: 0.9rem;
}

.result-section {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.result-row {
  display: flex;
  gap: 0.4rem;
}

.btn-result {
  flex: 1;
  padding: 0.6rem 0.3rem;
  border: 2px solid var(--border);
  background: var(--surface-alt);
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--text);
  transition: all 0.2s;
}

.btn-result:hover {
  border-color: var(--primary);
  background: rgba(139, 92, 246, 0.1);
}

.btn-result.active {
  border-color: var(--success);
  background: rgba(40, 167, 69, 0.15);
  color: var(--success);
}

.btn-result.win {
  border-color: rgba(139, 92, 246, 0.3);
}

.btn-result.lose {
  border-color: rgba(239, 68, 68, 0.3);
}

.btn-result.draw {
  border-color: rgba(250, 204, 21, 0.3);
}

.result-labels {
  display: flex;
  justify-content: space-between;
  font-size: 0.7rem;
  color: var(--text-muted);
  padding: 0 0.2rem;
}

.label-p1 {
  color: var(--primary);
}

.label-p2 {
  color: var(--danger);
}

.round-actions {
  margin-top: 1.5rem;
  text-align: center;
}

.next-round {
  width: 100%;
  padding: 1rem;
  font-size: 1.1rem;
}

.pending-msg {
  color: var(--text-muted);
  font-size: 0.9rem;
  font-style: italic;
}
</style>

