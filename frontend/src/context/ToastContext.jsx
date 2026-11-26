import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { CircleAlert, CircleCheck, Info, X } from 'lucide-react'

const ToastContext = createContext(null)

const STYLES = {
    success: 'bg-leaf text-white',
    error: 'bg-danger text-white',
    info: 'bg-charcoal text-white dark:bg-cream dark:text-charcoal',
}
const ICONS = { success: CircleCheck, error: CircleAlert, info: Info }

let toastCounter = 0

export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([])

    const dismiss = useCallback((id) => {
        setToasts((current) => current.filter((toast) => toast.id !== id))
    }, [])

    const show = useCallback(
        (type, message) => {
            toastCounter += 1
            const id = toastCounter
            setToasts((current) => [...current, { id, type, message }])
            setTimeout(() => dismiss(id), 3500)
        },
        [dismiss],
    )

    const value = useMemo(
        () => ({
            success: (message) => show('success', message),
            error: (message) => show('error', message),
            info: (message) => show('info', message),
        }),
        [show],
    )

    return (
        <ToastContext.Provider value={value}>
            {children}
            <div
                aria-live="polite"
                className="pointer-events-none fixed inset-x-0 top-4 z-50 flex flex-col items-center gap-2 px-4"
            >
                {toasts.map((toast) => {
                    const Icon = ICONS[toast.type]
                    return (
                        <div
                            key={toast.id}
                            role="status"
                            className={`pointer-events-auto flex w-full max-w-md items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium shadow-lg ${STYLES[toast.type]}`}
                        >
                            <Icon className="h-5 w-5 shrink-0" aria-hidden />
                            <span className="flex-1">{toast.message}</span>
                            <button type="button" onClick={() => dismiss(toast.id)} aria-label="Tutup notifikasi">
                                <X className="h-4 w-4" />
                            </button>
                        </div>
                    )
                })}
            </div>
        </ToastContext.Provider>
    )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useToast() {
    const ctx = useContext(ToastContext)
    if (!ctx) throw new Error('useToast harus dipakai di dalam ToastProvider')
    return ctx
}