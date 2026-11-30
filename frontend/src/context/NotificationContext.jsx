import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { useAuth } from './AuthContext'
import { notificationService } from '../services/notificationService'

const NotificationContext = createContext(null)

export function NotificationProvider({ children }) {
    const { role } = useAuth()
    const [state, setState] = useState({ items: [], reminderEnabled: true })

    useEffect(() => {
        if (role !== 'admin') return undefined
        let active = true
        notificationService
            .list()
            .then((data) => {
                if (active) setState({ items: data.items, reminderEnabled: data.reminderEnabled })
            })
            .catch(() => { })
        return () => {
            active = false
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