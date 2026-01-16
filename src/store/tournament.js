import { reactive, watch } from 'vue'

const STORAGE_KEY = 'mtg-tournament'

// Carica dati da localStorage
function loadFromStorage() {
  const data = localStorage.getItem(STORAGE_KEY)
  if (data) {
    try {
      return JSON.parse(data)
    } catch (e) {
      console.error('Errore nel parsing localStorage:', e)
    }
  }
  return null
}

// Stato iniziale
const defaultState = {
  players: [], // { id, name, points, wins, losses, draws, opponents }
  rounds: [],  // { roundNumber, matches: [{ player1Id, player2Id, result }] }
  currentRound: 0,
  tournamentStarted: false
}

const savedState = loadFromStorage()
export const store = reactive(savedState || { ...defaultState })

// Salva automaticamente su localStorage ad ogni cambio
watch(
  () => store,
  (newState) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newState))
  },
  { deep: true }
)

// Azioni
export function addPlayer(name) {
  if (!name.trim()) return false
  if (store.players.some(p => p.name.toLowerCase() === name.toLowerCase().trim())) {
    return false // Nome già esistente
  }
  store.players.push({
    id: Date.now().toString(),
    name: name.trim(),
    points: 0,
    wins: 0,
    losses: 0,
    draws: 0,
    opponents: []
  })
  return true
}

export function removePlayer(id) {
  if (store.tournamentStarted) return false
  const index = store.players.findIndex(p => p.id === id)
  if (index > -1) {
    store.players.splice(index, 1)
    return true
  }
  return false
}

export function startTournament() {
  if (store.players.length < 2) return false
  store.tournamentStarted = true
  store.currentRound = 0
  generateNextRound()
  return true
}

// Mescola array (Fisher-Yates shuffle)
function shuffleArray(array) {
  const shuffled = [...array]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}

export function generateNextRound() {
  store.currentRound++
  
  let playersToMatch
  
  if (store.currentRound === 1) {
    // Round 1: accoppiamenti casuali
    playersToMatch = shuffleArray(store.players)
  } else {
    // Round 2+: ordina per punti (sistema svizzero)
    playersToMatch = [...store.players].sort((a, b) => b.points - a.points)
  }
  
  const matches = []
  const paired = new Set()
  
  // Accoppia giocatori
  for (let i = 0; i < playersToMatch.length; i++) {
    const player1 = playersToMatch[i]
    if (paired.has(player1.id)) continue
    
    // Cerca il miglior avversario (non ancora accoppiato, non già affrontato)
    let bestOpponent = null
    for (let j = i + 1; j < playersToMatch.length; j++) {
      const player2 = playersToMatch[j]
      if (paired.has(player2.id)) continue
      
      // Preferisci chi non hai già affrontato
      if (!player1.opponents.includes(player2.id)) {
        bestOpponent = player2
        break
      }
      // Altrimenti prendi il primo disponibile come fallback
      if (!bestOpponent) bestOpponent = player2
    }
    
    if (bestOpponent) {
      matches.push({
        id: `${store.currentRound}-${matches.length}`,
        player1Id: player1.id,
        player2Id: bestOpponent.id,
        result: null
      })
      paired.add(player1.id)
      paired.add(bestOpponent.id)
    }
  }
  
  // Gestisci BYE se numero dispari
  const unpaired = playersToMatch.filter(p => !paired.has(p.id))
  if (unpaired.length === 1) {
    const byePlayer = unpaired[0]
    matches.push({
      id: `${store.currentRound}-bye`,
      player1Id: byePlayer.id,
      player2Id: null, // BYE
      result: 'bye'
    })
    // Il BYE dà automaticamente 3 punti
    byePlayer.points += 3
    byePlayer.wins += 1
  }
  
  store.rounds.push({
    roundNumber: store.currentRound,
    matches,
    completed: unpaired.length === 1 && matches.length === 1 // Solo BYE
  })
}

// Helper per calcolare punti in base al risultato
function getPointsForResult(result) {
  // Risultati possibili: p1_3_0, p1_2_1, draw, p2_2_1, p2_3_0
  switch (result) {
    case 'p1_3_0': return { p1: 3, p2: 0, winner: 'p1' }
    case 'p1_2_1': return { p1: 2, p2: 1, winner: 'p1' }
    case 'draw':   return { p1: 1, p2: 1, winner: null }
    case 'p2_2_1': return { p1: 1, p2: 2, winner: 'p2' }
    case 'p2_3_0': return { p1: 0, p2: 3, winner: 'p2' }
    default: return null
  }
}

export function submitMatchResult(roundIndex, matchId, result) {
  const round = store.rounds[roundIndex]
  if (!round) return false
  
  const match = round.matches.find(m => m.id === matchId)
  if (!match || match.result === 'bye') return false
  
  const player1 = store.players.find(p => p.id === match.player1Id)
  const player2 = store.players.find(p => p.id === match.player2Id)
  
  if (!player1 || !player2) return false
  
  // Rimuovi risultato precedente se presente
  if (match.result) {
    const oldPoints = getPointsForResult(match.result)
    if (oldPoints) {
      player1.points -= oldPoints.p1
      player2.points -= oldPoints.p2
      if (oldPoints.winner === 'p1') {
        player1.wins -= 1
        player2.losses -= 1
      } else if (oldPoints.winner === 'p2') {
        player2.wins -= 1
        player1.losses -= 1
      } else {
        player1.draws -= 1
        player2.draws -= 1
      }
    }
  } else {
    // Prima volta: registra gli avversari
    player1.opponents.push(player2.id)
    player2.opponents.push(player1.id)
  }
  
  // Applica nuovo risultato
  match.result = result
  const newPoints = getPointsForResult(result)
  
  if (newPoints) {
    player1.points += newPoints.p1
    player2.points += newPoints.p2
    if (newPoints.winner === 'p1') {
      player1.wins += 1
      player2.losses += 1
    } else if (newPoints.winner === 'p2') {
      player2.wins += 1
      player1.losses += 1
    } else {
      player1.draws += 1
      player2.draws += 1
    }
  }
  
  // Controlla se il round è completato
  round.completed = round.matches.every(m => m.result !== null)
  
  return true
}

export function canGenerateNextRound() {
  if (!store.tournamentStarted) return false
  if (store.rounds.length === 0) return false
  const lastRound = store.rounds[store.rounds.length - 1]
  return lastRound.completed
}

export function resetTournament() {
  store.players = []
  store.rounds = []
  store.currentRound = 0
  store.tournamentStarted = false
}

export function getPlayerById(id) {
  return store.players.find(p => p.id === id)
}

export function getSortedStandings() {
  return [...store.players].sort((a, b) => {
    // Prima per punti
    if (b.points !== a.points) return b.points - a.points
    // Poi per vittorie
    if (b.wins !== a.wins) return b.wins - a.wins
    // Poi alfabetico
    return a.name.localeCompare(b.name)
  })
}

