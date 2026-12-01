// Constantes de l'application

import { isSeasonActive } from './seasons'

// Adresse de contact affichée (et réellement utilisée dans les mailto:)
export const CONTACT_EMAIL = 'infinitysoft074@gmail.com'

// Prix de l'envoi — source de vérité unique.
// (formatters.js dérive ses libellés d'ici, ne pas dupliquer les montants.)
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
    description: 'Des bougies à souffler pour découvrir le message',
    color: 'from-pink-500 to-violet-electric',
    type: 'birthday'
  },
  {
    id: 'scratch',
    name: 'Ticket à gratter',
    icon: '🪙',
    description: 'Gratte la pellicule argentée, le message est le gros lot',
    color: 'from-amber-400 to-rose-500'
  },
  {
    id: 'snowglobe',
    name: 'Boule à neige',
    icon: '❄️',
    description: 'Secoue la boule : quand la neige retombe, ta carte de Noël apparaît',
    color: 'from-emerald-800 to-rose-800',
    type: 'christmas',
    season: 'fetes'
  },
  {
    id: 'midnight',
    name: 'Minuit pile',
    icon: '🥂',
    description: 'Compte à rebours, feu d\'artifice et l\'année qui bascule',
    color: 'from-slate-900 to-amber-500',
    type: 'newyear',
    season: 'fetes'
  }
]

/** Templates proposés à la création à une date donnée (saisons comprises). */
export function availableTemplates(date = new Date()) {
  return TEMPLATES.filter((t) => !t.season || isSeasonActive(t.season, date))
}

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

/**
 * Amorces de message par type de template.
 * Le champ vide (20 caractères minimum) est la principale friction du
 * parcours : proposer un point de départ évite la page blanche.
 * `{name}` est remplacé par le prénom du destinataire.
 */
export const MESSAGE_STARTERS = {
  love: [
    "{name}, ça fait un moment que je voulais te dire quelque chose...",
    "Je ne sais pas trop comment le dire, alors je le dis simplement : je crois que je suis en train de tomber amoureux(se) de toi.",
    "Il y a des gens qu'on croise, et il y a toi. Depuis qu'on se connaît, {name}, tout est un peu plus lumineux.",
    "Je repense souvent à la première fois qu'on s'est parlé. Depuis, je n'arrive plus à te sortir de ma tête."
  ],
  friendship: [
    "{name}, je te le dis rarement, mais tu comptes énormément pour moi.",
    "Merci d'être là. Vraiment. Pas juste quand c'est facile : tout le temps.",
    "On ne choisit pas sa famille, mais on choisit ses amis. Et je te choisirais encore mille fois."
  ],
  apology: [
    "{name}, j'ai merdé. Je ne cherche pas d'excuse, je veux juste que tu saches que je m'en rends compte.",
    "Je suis désolé(e). Sincèrement. Tu ne méritais pas ça.",
    "Je préfère m'excuser maladroitement que laisser le silence s'installer entre nous."
  ],
  pro: [
    "Travailler avec toi, {name}, c'est apprendre quelque chose à chaque fois.",
    "Je voulais te le dire sans attendre un entretien annuel : tu fais un travail remarquable.",
    "Tu as cette capacité rare à rendre les choses simples pour tout le monde autour de toi."
  ],
  fun: [
    "{name}, j'ai un défi pour toi. Tu es prêt(e) ?",
    "Règle du jeu : tu réponds honnêtement, sans réfléchir. Prêt(e) ?"
  ],
  birthday: [
    "Joyeux anniversaire {name} ! Une année de plus, et toujours la même personne géniale.",
    "{name}, je te souhaite une année à la hauteur de ce que tu apportes aux autres.",
    "Bon anniversaire ! Profite bien de ta journée, tu la mérites."
  ],
  christmas: [
    "Joyeux Noël {name} ! Cette année, mon plus beau cadeau, c'est de t'avoir dans ma vie.",
    "{name}, pas besoin de sapin pour que je pense à toi. Mais Noël me donne une bonne excuse pour te le dire.",
    "Je ne sais pas ce que le Père Noël t'apporte, alors je t'envoie au moins ces quelques mots, {name}."
  ],
  newyear: [
    "Bonne année {name} ! Je te souhaite douze mois aussi lumineux que toi.",
    "{name}, s'il y a une résolution que je tiens cette année, c'est de te dire enfin ce que je ressens.",
    "Nouvelle année, même évidence : je suis heureux(se) de t'avoir. Bonne année {name} !"
  ]
}

/**
 * Emojis suggérés selon l'occasion : des cœurs pour une carte de Noël, ça
 * marche, mais un sapin et des flocons, c'est mieux.
 */
export const EMOJI_SUGGESTIONS = {
  default: ['❤️', '💕', '💘', '💖', '💗', '💓', '💞', '💝', '🌹', '🌺', '✨', '⭐', '💫', '🎵', '🎶', '😍', '🥰', '😘'],
  christmas: ['🎄', '🎁', '❄️', '⛄', '🌟', '🔔', '🦌', '🍪', '🕯️', '❤️', '✨', '🥰'],
  newyear: ['🥂', '🍾', '🎆', '🎇', '✨', '🎉', '🕛', '🌟', '💫', '❤️', '🙌', '😘'],
  birthday: ['🎂', '🎈', '🎁', '🎉', '🥳', '🕯️', '✨', '💖', '🌟', '🍰', '🎊', '😘']
}

/**
 * Type de contenu d'un template (détermine les amorces proposées).
 * Les templates sans `type` explicite sont des déclarations d'amour.
 */
export function getTemplateType(templateId) {
  const template = TEMPLATES.find((t) => t.id === templateId)
  return template?.type || 'love'
}

