import { CircleAlert, CircleCheck, Inbox, Info } from 'lucide-react'
import Button from './Button'
import Spinner from './Spinner'

export function PageLoading() {
    return (
        <div className="grid place-items-center py-16 text-pumpkin">
            <Spinner className="h-8 w-8" />
        </div>
    )
}

export function ErrorState({ message = 'Data gagal dimuat.', onRetry }) {
    return (
        <div className="flex flex-col items-center gap-3 py-12 text-center">
            <CircleAlert className="h-8 w-8 text-danger" aria-hidden />
            <p className="text-sm text-neutral-600 dark:text-neutral-300">{message}</p>
            {onRetry && (
                <Button variant="secondary" onClick={onRetry}>
                    Coba lagi
                </Button>
            )}
        </div>
    )
}

export function EmptyState({ icon: Icon = Inbox, title, description, action }) {
    return (
        <div className="flex flex-col items-center gap-2 py-10 text-center">
            <Icon className="h-8 w-8 text-neutral-400" aria-hidden />
            <p className="font-semibold">{title}</p>
            {description && (
                <p className="max-w-xs text-sm text-neutral-500 dark:text-neutral-400">{description}</p>
            )}
            {action}
        </div>
    )
}

const NOTICE = {
    info: { box: 'border-pumpkin/40 bg-pumpkin/10', color: 'text-pumpkin', icon: Info },
    success: { box: 'border-leaf/40 bg-leaf/10', color: 'text-leaf', icon: CircleCheck },
    error: { box: 'border-danger/40 bg-danger/10', color: 'text-danger', icon: CircleAlert },
}

export function Notice({ tone = 'info', title, children }) {
    const config = NOTICE[tone]
    const Icon = config.icon
    return (
        <div className={`flex gap-3 rounded-xl border p-4 ${config.box}`}>
            <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${config.color}`} aria-hidden />
            <div className="text-sm">
                <p className="font-semibold">{title}</p>
                {children && <div className="mt-0.5 text-neutral-600 dark:text-neutral-300">{children}</div>}
            </div>
        </div>
    )
}