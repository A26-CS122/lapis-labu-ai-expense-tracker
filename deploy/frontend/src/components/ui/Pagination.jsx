import { ChevronLeft, ChevronRight } from 'lucide-react'

export default function Pagination({ page, totalPages, total, pageSize, unit = 'transaksi', onChange }) {
    const start = total === 0 ? 0 : (page - 1) * pageSize + 1
    const end = Math.min(page * pageSize, total)
    const buttonClass =
        'grid h-8 w-8 place-items-center rounded-lg ring-1 ring-black/10 transition hover:bg-cream disabled:opacity-40 dark:ring-white/10 dark:hover:bg-charcoal'

    return (
        <div className="flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400">
            <span>
                {start}–{end} dari {total} {unit}
            </span>
            <div className="flex items-center gap-2">
                <button type="button" className={buttonClass} disabled={page <= 1} onClick={() => onChange(page - 1)} aria-label="Halaman sebelumnya">
                    <ChevronLeft className="h-4 w-4" />
                </button>
                <span>
                    {page} / {totalPages}
                </span>
                <button type="button" className={buttonClass} disabled={page >= totalPages} onClick={() => onChange(page + 1)} aria-label="Halaman berikutnya">
                    <ChevronRight className="h-4 w-4" />
                </button>
            </div>
        </div>
    )
}