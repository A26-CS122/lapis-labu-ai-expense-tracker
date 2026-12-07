const AUTH_KEY = 'lapislabu_auth'

export function getStoredAuth() {
    try {
        const raw = localStorage.getItem(AUTH_KEY)
        return raw ? JSON.parse(raw) : null
    } catch {
        return null
    }
}

export function saveAuth(auth) {
    localStorage.setItem(AUTH_KEY, JSON.stringify(auth))
}

export function clearAuth() {
    localStorage.removeItem(AUTH_KEY)
}