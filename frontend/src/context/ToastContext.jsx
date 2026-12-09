import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'
import { CircleAlert, CircleCheck, Info, X } from 'lucide-react'

const ToastActionsContext = createContext(null)
const ToastListContext = createContext({ toasts: [], dismiss: () => { } })

const STYLES = {
    success: 'bg-leaf text-white',
    error: 'bg-danger text-white',
    info: 'bg-charcoal text-white dark:bg-cream dark:text-charcoal',
}
const ICONS = { success: CircleCheck, error: CircleAlert, info: Info }

let toastCounter = 0

export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([])
    const recentToastRef = useRef({ key: '', at: 0 })

    const dismiss = useCallback((id) => {
        setToasts((current) => current.filter((toast) => toast.id !== id))
    }, [])

    const show = useCallback(
        (type, message) => {
            const key = `${type}::${String(message ?? '')}`
            const now = Date.now()
            if (recentToastRef.current.key === key && now - recentToastRef.current.at < 600) {
                return
            }
            recentToastRef.current = { key, at: now }

            toastCounter += 1
            const id = toastCounter
            setToasts((current) => {
                if (current.some((t) => t.type === type && t.message === message)) {
                    return current
                }
                return [...current, { id, type, message }]
            })
            setTimeout(() => dismiss(id), 3500)
        },
        [dismiss],
    )

    const actions = useMemo(
        () => ({
            success: (message) => show('success', message),
            error: (message) => show('error', message),
            info: (message) => show('info', message),
        }),
        [show],
    )
    const list = useMemo(() => ({ toasts, dismiss }), [toasts, dismiss])

    return (
        <ToastActionsContext.Provider value={actions}>
            <ToastListContext.Provider value={list}>{children}</ToastListContext.Provider>
        </ToastActionsContext.Provider>
    )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useToast() {
    const ctx = useContext(ToastActionsContext)
    if (!ctx) throw new Error('useToast harus dipakai di dalam ToastProvider')
    return ctx
}

// Dipasang di dalam area konten utama, tepat di bawah header (mendorong konten ke bawah)
export function ToastViewport() {
    const { toasts, dismiss } = useContext(ToastListContext)
    if (toasts.length === 0) return null

    return (
        <div aria-live="polite" className="relative z-20 mb-4 flex w-full flex-col gap-2">
            {toasts.map((toast) => {
                const Icon = ICONS[toast.type]
                return (
                    <div
                        key={toast.id}
                        role="status"
                        className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium shadow-sm ${STYLES[toast.type]}`}
                    >
                        <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white/20">
                            <Icon className="h-4 w-4" aria-hidden />
                        </span>
                        <span className="min-w-0 flex-1">{toast.message}</span>
                        <button
                            type="button"
                            onClick={() => dismiss(toast.id)}
                            aria-label="Tutup notifikasi"
                            className="shrink-0 rounded-md p-0.5 transition hover:bg-white/15"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </div>
                )
            })}
        </div>
    )
}