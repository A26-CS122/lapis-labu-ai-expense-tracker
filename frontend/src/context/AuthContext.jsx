import { createContext, useContext, useState } from 'react'

const AuthContext = createContext(null)

const USERS = {
    admin: { name: 'Rina Putri', role: 'admin' },
    owner: { name: 'Dewi Lestari', role: 'owner' },
}

export function AuthProvider({ children }) {
    // SEMENTARA: ganti peran lewat console browser:
    // localStorage.setItem('dev_role', 'owner')  lalu refresh
    const [user] = useState(() => {
        const role = localStorage.getItem('dev_role') === 'owner' ? 'owner' : 'admin'
        return USERS[role]
    })

    return (
        <AuthContext.Provider value={{ user, role: user.role }}>
            {children}
        </AuthContext.Provider>
    )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
    const ctx = useContext(AuthContext)
    if (!ctx) throw new Error('useAuth harus dipakai di dalam AuthProvider')
    return ctx
}