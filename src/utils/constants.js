// Constantes de l'application

// Prix de l'envoi
export const PRICE = {
  XOF: 200,
  EUR: 0.30,
  USD: 0.33
}

// Templates disponibles
export const TEMPLATES = [
  {
    id: 'game',
    name: 'Game Over ?',
    icon: '🎮',
    description: 'Mini-jeu rétro style pixel art avec challenges',
    color: 'from-purple-500 to-pink-500'
  },
  {
    id: 'playlist',
    name: 'Playlist Feelings',
    icon: '🎵',
    description: 'Interface type Spotify avec visualiseur audio',
    color: 'from-green-500 to-teal-500'
  },
  {
    id: 'swipe',
    name: 'Swipe Right IRL',
    icon: '🌟',
    description: 'Interface type Tinder mockup humoristique',
    color: 'from-orange-500 to-red-500'
  },
  {
    id: 'chat',
    name: 'Chat Simulation',
    icon: '💬',
    description: 'Interface WhatsApp avec messages progressifs',
    color: 'from-blue-500 to-cyan-500'
  },
  {
    id: 'graffiti',
    name: 'Graffiti Digital',
    icon: '🎨',
    description: 'Mur virtuel 3D avec effet spray paint',
    color: 'from-yellow-500 to-orange-500'
  },
  {
    id: 'quick',
    name: 'Quick Vibe',
    icon: '⚡',
    description: 'Design minimaliste et élégant',
    color: 'from-indigo-500 to-purple-500'
  },
  {
    id: 'friend',
    name: 'Bestie Alert',
    icon: '🫂',
    description: 'Pour tes vrai(e)s potes en or',
    color: 'from-cyan-bright to-violet-electric',
    type: 'friendship'
  },
  {
    id: 'apology',
    name: 'Scuse Me',
    icon: '🏳️',
    description: 'Drapeau blanc, j\'ai merdé',
    color: 'from-gray-medium to-dark-secondary',
    type: 'apology'
  },
  {
    id: 'pro',
    name: 'Compliment Pro',
    icon: '🏢',
    description: 'Style recommandation pro (respect + vibes)',
    color: 'from-blue-500 to-cyan-500',
    type: 'pro'
  },
  {
    id: 'truthdare',
    name: 'Truth or Dare',
    icon: '🎲',
    description: 'Défi fun: vérité ou action',
    color: 'from-orange-500 to-yellow-500',
    type: 'fun'
  },
  {
    id: 'birthday',
    name: 'Birthday Hype',
    icon: '🎂',
    description: 'Pour souhaiter un anniversaire (stylé)',
    color: 'from-pink-500 to-violet-electric',
    type: 'birthday'
  }
]

// Options musicales (musiques libres de droits)
export const MUSIC_OPTIONS = [
  { 
    id: 'love-classic', 
    name: 'Love Songs Classiques', 
    url: 'https://www.bensound.com/bensound-music/bensound-love.mp3'
  },
  { 
    id: 'romantic', 
    name: 'Romantic Piano', 
    url: 'https://www.bensound.com/bensound-music/bensound-romantic.mp3'
  },
  { 
    id: 'sweet', 
    name: 'Sweet Romance', 
    url: 'https://www.bensound.com/bensound-music/bensound-sunny.mp3'
  },
  { 
    id: 'dreams', 
    name: 'Dreams', 
    url: 'https://www.bensound.com/bensound-music/bensound-dreams.mp3'
  },
  { 
    id: 'slowmotion', 
    name: 'Slow Motion', 
    url: 'https://www.bensound.com/bensound-music/bensound-slowmotion.mp3'
  },
  { 
    id: 'acoustic', 
    name: 'Acoustic Breeze', 
    url: 'https://www.bensound.com/bensound-music/bensound-acousticbreeze.mp3'
  },
  { 
    id: 'none', 
    name: 'Sans musique', 
    url: null 
  }
]

// Citations motivantes pour le Courage Boost
export const COURAGE_QUOTES = [
  "95% des regrets viennent de ce qu'on n'a pas fait",
  "Le pire qui puisse arriver ? Tu seras fixé(e)",
  "Tu es à 30 secondes d'un potentiel OUI ! 🚀",
  "Fortune favors the bold",
  "Et si c'était LE bon moment ?",
  "Ton futur toi te remercie déjà",
  "200F pour une chance de bonheur, c'est cadeau",
  "Les meilleures histoires commencent par un acte de courage",
  "Tu ne sauras jamais si tu n'essaies pas",
  "L'amour est au bout du clic",
  "Déjà 1,247 personnes ont osé aujourd'hui",
  "Il/Elle attend peut-être juste que tu fasses le premier pas",
  "No risk, no story",
  "Le timing parfait n'existe pas, crée-le",
  "Spoiler : tu ne regretteras pas d'avoir essayé"
]

// Options de réponse pour le destinataire
export const RESPONSE_OPTIONS = [
  {
    id: 'positive',
    emoji: '❤️',
    label: 'Je ressens la même chose !',
    color: 'bg-gradient-to-r from-pink-500 to-red-500'
  },
  {
    id: 'thinking',
    emoji: '💭',
    label: "J'ai besoin d'y penser",
    color: 'bg-gradient-to-r from-purple-500 to-indigo-500'
  },
  {
    id: 'friends',
    emoji: '😊',
    label: 'Merci, mais restons amis',
    color: 'bg-gradient-to-r from-blue-500 to-cyan-500'
  },
  {
    id: 'custom',
    emoji: '💌',
    label: 'Réponse personnalisée',
    color: 'bg-gradient-to-r from-orange-500 to-yellow-500'
  }
]

// URL de l'API MoneyFusion (à configurer)
export const MONEYFUSION_API_URL = import.meta.env.VITE_MONEYFUSION_API_URL || ''
