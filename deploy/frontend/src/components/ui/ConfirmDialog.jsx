import { useEffect, useSyncExternalStore } from 'react'
import { Trash2 } from 'lucide-react'
import Button from './Button'

function cekModeGelap() {
    if (typeof document === 'undefined') return false
    const html = document.documentElement
    return html.classList.contains('dark') || html.dataset.theme === 'dark'
}

function subscribeModeGelap(callback) {
    if (typeof document === 'undefined') return () => { }
    const html = document.documentElement
    const observer = new MutationObserver(() => callback())
    observer.observe(html, {
        attributes: true,
        attributeFilter: ['class', 'data-theme'],
    })
    return () => observer.disconnect()
}

export default function ConfirmDialog({
    open,
    title,
    children,
    confirmLabel = 'Ya, Hapus',
    icon: Icon = Trash2,
    loading = false,
    onConfirm,
    onCancel,
}) {
    const gelap = useSyncExternalStore(subscribeModeGelap, cekModeGelap, () => false)

    useEffect(() => {
        if (!open) return undefined
        function handleKey(event) {
            if (event.key === 'Escape' && !loading) onCancel()
        }
        document.addEventListener('keydown', handleKey)
        return () => document.removeEventListener('keydown', handleKey)
    }, [open, loading, onCancel])

    if (!open) return null

    return (
        <div className="fixed inset-0 z-50 grid place-items-center bg-charcoal/55 p-4" role="presentation">
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="dialog-title"
                className="w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-xl dark:bg-charcoal-card"
            >
                <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full bg-danger/10 text-danger">
                    <Icon className="h-5 w-5" aria-hidden />
                </div>
                <h2
                    id="dialog-title"
                    className="text-lg font-bold text-neutral-900 dark:text-white"
                    style={{ color: gelap ? '#FFFFFF' : '#171717' }}
                >
                    {title}
                </h2>
                <div className="mt-3 text-sm text-neutral-600 dark:text-neutral-300">{children}</div>
                <div className="mt-6 grid grid-cols-2 gap-3">
                    <Button variant="secondary" onClick={onCancel} disabled={loading}>
                        Batal
                    </Button>
                    <Button variant="danger" onClick={onConfirm} loading={loading}>
                        {confirmLabel}
                    </Button>
                </div>
            </div>
        </div>
    )
}