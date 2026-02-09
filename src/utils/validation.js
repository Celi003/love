// Utilitaires de validation

export function validateEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return re.test(email)
}

export function validatePhone(phone) {
  // Format: +229 XX XX XX XX ou similaire
  const re = /^\+?[0-9\s]{8,15}$/
  return re.test(phone)
}

export function validateMessage(message, minLength = 20) {
  return message && message.trim().length >= minLength
}

export function validateRecipientName(name) {
  return name && name.trim().length >= 2
}
