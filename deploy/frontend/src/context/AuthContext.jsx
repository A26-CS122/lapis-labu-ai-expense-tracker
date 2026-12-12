import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { authService } from '../services/authService'
import { clearAuth, getStoredAuth, saveAuth } from '../lib/storage'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
    const [auth, setAuth] = useState(() => getStoredAuth())

    const login = useCallback(async (credentials) => {
        const result = await authService.login(credentials)
        saveAuth(result)
        setAuth(result)
        return result.user
    }, [])

    const logout = useCallback(() => {
        clearAuth()
        setAuth(null)
    }, [])

    // Memperbarui data pengguna yang sedang masuk (misalnya setelah ubah profil)
    const updateUser = useCallback((partial) => {
        const current = getStoredAuth()
        if (!current) return
        const next = { ...current, user: { ...current.user, ...partial } }
        saveAuth(next)
        setAuth(next)
    }, [])

    const value = useMemo(
        () => ({
            user: auth?.user ?? null,
            role: auth?.user?.role ?? null,
            isAuthenticated: Boolean(auth),
            login,
            logout,
            updateUser,
        }),
        [auth, login, logout, updateUser],
    )

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
    const ctx = useContext(AuthContext)
    if (!ctx) throw new Error('useAuth harus dipakai di dalam AuthProvider')
    return ctx
}