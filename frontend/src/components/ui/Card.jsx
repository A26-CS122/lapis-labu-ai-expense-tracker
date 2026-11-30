const TONES = {
    orange: 'bg-pumpkin/10 text-pumpkin ring-pumpkin/30',
    green: 'bg-leaf/10 text-leaf ring-leaf/30',
    gray: 'bg-neutral-100 text-neutral-600 ring-neutral-200 dark:bg-white/10 dark:text-neutral-300 dark:ring-white/10',
}

export function Card({ className = '', children, ...props }) {
    // Kalau className sudah berisi padding (p-4, p-0, dst), padding bawaan tidak dipakai
    const padding = /(^|\s)p-\d/.test(className) ? '' : 'p-5'
    return (
        <div
            className={`rounded-2xl bg-white shadow-sm ring-1 ring-black/5 dark:bg-charcoal-card dark:ring-white/10 ${padding} ${className}`}
            {...props}
        >
            {children}
        </div>
    )
}

export function Badge({ tone = 'orange', children }) {
    return (
        <span
            className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ${TONES[tone]}`}
        >
            {children}
        </span>
    )
}