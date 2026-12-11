import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { useAuth } from './AuthContext'
import { notificationService } from '../services/notificationService'

import { bukaKunciSuara, putarSuaraNotifikasi } from '../lib/notifSound'

const NotificationContext = createContext(null)
const JEDA_PANTAU = 60000

// Notifikasi sistem (OS). Tidak memakai silent:true supaya bunyi bawaan OS tetap
// jalan; `tag` mencegah notifikasi sejenis menumpuk. Tidak ada Web Push/service
// worker di aplikasi ini, jadi notifikasi sistem hanya muncul selama tab dibuka.
function tampilkanNotifikasiSistem(item) {
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return
    try {
        const notif = new Notification(item.title, {
            body: item.message,
            tag: `lapis-${item.type}`,
            silent: false,
            icon: '/favicon.svg',
        })
        notif.onclick = () => {
            window.focus()
            notif.close()
        }
    } catch {
        // sebagian browser (mis. Android) mewajibkan service worker untuk ini
    }
}

async function mintaIzinNotifikasi() {
    if (typeof Notification === 'undefined' || Notification.permission !== 'default') return
    try {
        await Notification.requestPermission()
    } catch {
        // diabaikan: tanpa izin, notifikasi tetap tampil di halaman
    }
}

export function NotificationProvider({ children }) {
    const { role } = useAuth()
    const [state, setState] = useState({ items: [], reminderEnabled: true })

    // Interaksi pertama di mana pun membuka izin audio (tanpa bunyi).
    useEffect(() => {
        const buka = () => bukaKunciSuara()
        window.addEventListener('pointerdown', buka, { once: true, capture: true })
        return () => window.removeEventListener('pointerdown', buka, { capture: true })
    }, [])

    useEffect(() => {
        if (role !== 'admin') return undefined
        let active = true
        let sudahAda = false
        let idTerakhir = new Set()

        const muat = async () => {
            try {
                const data = await notificationService.list()
                const baru = sudahAda ? data.items.filter((item) => !idTerakhir.has(item.id)) : []
                idTerakhir = new Set(data.items.map((item) => item.id))
                sudahAda = true
                if (!active) return
                setState({ items: data.items, reminderEnabled: data.reminderEnabled })
                if (baru.length > 0 && data.reminderEnabled) {
                    putarSuaraNotifikasi()
                    tampilkanNotifikasiSistem(baru[0])
                }
            } catch {
                // biarkan notifikasi lama tetap tampil
            }
        }

        muat()
        const jam = setInterval(() => {
            if (document.visibilityState === 'visible') muat()
        }, JEDA_PANTAU)
        return () => {
            active = false
            clearInterval(jam)
        }
    }, [role])

    const markAllRead = useCallback(async () => {
        await notificationService.markAllRead()
        setState((current) => ({
            ...current,
            items: current.items.map((item) => ({ ...item, read: true })),
        }))
    }, [])

    const setReminderEnabled = useCallback(async (enabled) => {
        await notificationService.setReminder(enabled)
        setState((current) => ({ ...current, reminderEnabled: enabled }))
        if (enabled) {
            await mintaIzinNotifikasi() // harus dari aksi user, bukan saat halaman dimuat
        }
    }, [])

    const value = useMemo(
        () => ({
            items: state.items,
            reminderEnabled: state.reminderEnabled,
            unreadCount: state.items.filter((item) => !item.read).length,
            markAllRead,
            setReminderEnabled,
        }),
        [state, markAllRead, setReminderEnabled],
    )

    return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useNotifications() {
    const ctx = useContext(NotificationContext)
    if (!ctx) throw new Error('useNotifications harus dipakai di dalam NotificationProvider')
    return ctx
}