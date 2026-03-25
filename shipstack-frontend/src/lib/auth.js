function decodeJwtPayload(token) {
  try {
    const base64Url = token.split('.')[1]
    if (!base64Url) return null

    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=')

    const json = atob(padded)
    return JSON.parse(json)
  } catch {
    return null
  }
}

export function saveAuth(token, username) {
  localStorage.setItem('token', token)
  localStorage.setItem('username', username || '')
}

export function clearAuth() {
  localStorage.removeItem('token')
  localStorage.removeItem('username')
}

export function getToken() {
  return localStorage.getItem('token')
}

export function getUsername() {
  return localStorage.getItem('username')
}

export function isAuthenticated() {
  const token = localStorage.getItem('token')
  if (!token) return false

  const payload = decodeJwtPayload(token)
  if (!payload) {
    clearAuth()
    return false
  }

  if (payload.exp) {
    const now = Date.now() / 1000
    if (payload.exp < now) {
      clearAuth()
      return false
    }
  }

  return true
}