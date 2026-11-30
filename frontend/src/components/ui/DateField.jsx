import { CalendarDays } from 'lucide-react'
import { formatDateLong } from '../../lib/format'

export default function DateField({ id, value, max, error, onChange }) {
    return (
        <label
            htmlFor={id}
            className={`relative flex cursor-pointer items-center justify-between gap-2 rounded-xl border bg-white px-4 py-3 text-sm dark:bg-charcoal-card ${error ? 'border-danger' : 'border-black/10 dark:border-white/10'
                }`}
        >
            <span>{value ? formatDateLong(value) : 'Pilih tanggal'}</span>
            <CalendarDays className="h-4 w-4 shrink-0 text-neutral-400" aria-hidden />
            <input
                id={id}
                type="date"
                value={value}
                max={max}
                aria-invalid={Boolean(error)}
                onChange={(e) => onChange(e.target.value)}
                onClick={(e) => {
                    try {
                        e.currentTarget.showPicker()
                    } catch {
                        // peramban lama: pakai kontrol bawaan
                    }
                }}
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            />
        </label>
    )
}