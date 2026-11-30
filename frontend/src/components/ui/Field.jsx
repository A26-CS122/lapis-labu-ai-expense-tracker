import { ChevronDown, CircleAlert, Sparkles, X } from 'lucide-react'

const BASE =
    'w-full rounded-xl border bg-white px-4 py-3 text-sm text-charcoal outline-none transition placeholder:text-neutral-400 focus:border-pumpkin focus:ring-2 focus:ring-pumpkin/20 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-charcoal-card dark:text-cream'

const borderClass = (error) =>
    error ? 'border-danger' : 'border-black/10 dark:border-white/10'

export function FormField({ label, required, error, hint, badge, action, htmlFor, children }) {
    return (
        <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
                <label htmlFor={htmlFor} className="whitespace-nowrap text-xs font-bold uppercase tracking-wide">
                    {label} {required && <span className="text-danger">*</span>}
                </label>
                <div className="flex items-center gap-2">
                    {badge && (
                        <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-leaf/10 px-2 py-0.5 text-[11px] font-medium text-leaf">
                            <Sparkles className="h-3 w-3" aria-hidden />
                            {badge}
                        </span>
                    )}
                    {action}
                </div>
            </div>
            {children}
            {error ? (
                <p role="alert" className="mt-1.5 flex items-center gap-1 text-xs text-danger">
                    <CircleAlert className="h-3.5 w-3.5 shrink-0" aria-hidden />
                    {error}
                </p>
            ) : (
                hint && <p className="mt-1.5 text-xs text-neutral-500 dark:text-neutral-400">{hint}</p>
            )}
        </div>
    )
}

// onClear: bila diisi, tombol X muncul saat kolom tidak kosong
export function Input({ error, icon: Icon, onClear, className = '', ...props }) {
    const showClear = Boolean(onClear) && Boolean(props.value)
    const field = (
        <input
            className={`${BASE} ${borderClass(error)} ${Icon ? 'pl-11' : ''} ${showClear ? 'pr-11' : ''} ${className}`}
            aria-invalid={Boolean(error)}
            {...props}
        />
    )
    if (!Icon && !onClear) return field
    return (
        <div className="relative">
            {Icon && (
                <Icon
                    className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400"
                    aria-hidden
                />
            )}
            {field}
            {showClear && (
                <button
                    type="button"
                    onClick={onClear}
                    aria-label="Hapus pencarian"
                    className="absolute right-3 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full text-neutral-400 transition hover:bg-neutral-100 hover:text-charcoal dark:hover:bg-white/10 dark:hover:text-cream"
                >
                    <X className="h-4 w-4" aria-hidden />
                </button>
            )}
        </div>
    )
}

export function Select({ error, className = '', children, ...props }) {
    return (
        <div className="relative">
            <select
                className={`${BASE} ${borderClass(error)} appearance-none pr-10 ${className}`}
                aria-invalid={Boolean(error)}
                {...props}
            >
                {children}
            </select>
            <ChevronDown
                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400"
                aria-hidden
            />
        </div>
    )
}

export function Textarea({ error, className = '', ...props }) {
    return (
        <textarea
            rows={3}
            className={`${BASE} ${borderClass(error)} resize-none ${className}`}
            aria-invalid={Boolean(error)}
            {...props}
        />
    )
}