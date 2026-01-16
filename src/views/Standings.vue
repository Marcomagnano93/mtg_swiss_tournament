<script setup>
import { computed } from 'vue'
import { store, getSortedStandings } from '../store/tournament'

const standings = computed(() => getSortedStandings())
</script>

<template>
  <div class="standings-page">
    <h1>🏆 Classifica</h1>
    
    <div v-if="store.players.length === 0" class="empty">
      <p>Nessun giocatore nel torneo</p>
      <router-link to="/" class="btn primary">Vai al Setup</router-link>
    </div>
    
    <table v-else class="standings-table">
      <thead>
        <tr>
          <th class="pos">#</th>
          <th class="name">Giocatore</th>
          <th class="pts">Punti</th>
          <th class="record">V-S-P</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(player, index) in standings" :key="player.id" :class="{ first: index === 0 && store.tournamentStarted }">
          <td class="pos">{{ index + 1 }}</td>
          <td class="name">{{ player.name }}</td>
          <td class="pts">{{ player.points }}</td>
          <td class="record">{{ player.wins }}-{{ player.losses }}-{{ player.draws }}</td>
        </tr>
      </tbody>
    </table>
    
    <div v-if="store.tournamentStarted" class="round-info">
      Round {{ store.currentRound }}
    </div>
  </div>
</template>

<style scoped>
.standings-page {
  max-width: 600px;
  margin: 0 auto;
}

h1 {
  text-align: center;
  margin-bottom: 1.5rem;
}

.empty {
  text-align: center;
  padding: 2rem;
}

.empty p {
  margin-bottom: 1rem;
  color: var(--text-muted);
}

.standings-table {
  width: 100%;
  border-collapse: collapse;
  background: var(--surface);
  border-radius: 8px;
  overflow: hidden;
}

.standings-table th,
.standings-table td {
  padding: 0.9rem 1rem;
  text-align: left;
}

.standings-table th {
  background: var(--surface-alt);
  font-weight: 600;
  font-size: 0.85rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: var(--text-muted);
}

.standings-table td {
  border-top: 1px solid var(--border);
}

.standings-table tr:hover td {
  background: var(--surface-alt);
}

.standings-table tr.first td {
  background: rgba(255, 193, 7, 0.1);
}

.standings-table tr.first td.name {
  font-weight: 600;
}

.pos {
  width: 50px;
  text-align: center !important;
  font-weight: 600;
  color: var(--text-muted);
}

.pts {
  width: 80px;
  text-align: center !important;
  font-weight: 700;
  font-size: 1.1rem;
  color: var(--primary);
}

.record {
  width: 100px;
  text-align: center !important;
  font-family: monospace;
  font-size: 0.95rem;
}

.round-info {
  text-align: center;
  margin-top: 1rem;
  padding: 0.5rem;
  color: var(--text-muted);
  font-size: 0.9rem;
}
</style>

