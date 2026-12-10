import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'
import { CircleAlert, CircleCheck, Info, X } from 'lucide-react'

const ToastActionsContext = createContext(null)
const ToastListContext = createContext({ toasts: [], dismiss: () => { } })

const TOAST_DURATION_MS = 3500

const STYLES = {
    success:
        'border-charcoal bg-white text-charcoal shadow-lg dark:border-white/15 dark:bg-charcoal-card dark:text-cream',
    error:
        'border-danger bg-white text-charcoal shadow-lg dark:border-danger/70 dark:bg-charcoal-card dark:text-cream',
    info:
        'border-charcoal bg-white text-charcoal shadow-lg dark:border-white/15 dark:bg-charcoal-card dark:text-cream',
}

const ICON_WRAP = {
    success: 'border-leaf bg-leaf/15 text-leaf',
    error: 'border-danger bg-danger/15 text-danger',
    info: 'border-pumpkin bg-pumpkin/15 text-pumpkin',
}

const BAR_COLOR = {
    success: 'bg-leaf',
    error: 'bg-danger',
    info: 'bg-pumpkin',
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
            setTimeout(() => dismiss(id), TOAST_DURATION_MS)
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

export function ToastViewport() {
    const { toasts, dismiss } = useContext(ToastListContext)
    if (toasts.length === 0) return null

    return (
        <>
            <style>{`
                @keyframes toastShrink {
                    from { transform: scaleX(1); }
                    to { transform: scaleX(0); }
                }
                @keyframes toastPopIn {
                    from {
                        opacity: 0;
                        transform: translateY(12px) scale(0.97);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0) scale(1);
                    }
                }
            `}</style>
            <div
                aria-live="polite"
                className="pointer-events-none fixed right-4 bottom-20 left-4 z-50 flex flex-col items-end gap-2.5 sm:right-6 sm:bottom-6 sm:left-auto"
            >
                {toasts.map((toast) => {
                    const Icon = ICONS[toast.type]
                    return (
                        <div
                            key={toast.id}
                            role="status"
                            className={`pointer-events-auto relative w-full max-w-sm overflow-hidden rounded-2xl border-2 px-4 py-3 text-sm font-semibold animate-[toastPopIn_0.25s_ease-out_both] ${STYLES[toast.type]}`}
                        >
                            <div className="flex items-center gap-3">
                                <span
                                    className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 ${ICON_WRAP[toast.type]}`}
                                >
                                    <Icon className="h-4 w-4" aria-hidden />
                                </span>
                                <span className="min-w-0 flex-1">{toast.message}</span>
                                <button
                                    type="button"
                                    onClick={() => dismiss(toast.id)}
                                    aria-label="Tutup notifikasi"
                                    className="shrink-0 rounded-lg p-1 text-neutral-400 transition hover:bg-black/5 hover:text-charcoal dark:hover:bg-white/10 dark:hover:text-cream"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            </div>
                            <span
                                aria-hidden="true"
                                style={{ animationDuration: `${TOAST_DURATION_MS}ms` }}
                                className={`pointer-events-none absolute inset-x-0 bottom-0 h-1 origin-left animate-[toastShrink_linear_forwards] ${BAR_COLOR[toast.type]}`}
                            />
                        </div>
                    )
                })}
            </div>
        </>
    )
}