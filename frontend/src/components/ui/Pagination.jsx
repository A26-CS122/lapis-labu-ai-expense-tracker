import { ChevronLeft, ChevronRight } from 'lucide-react'

export default function Pagination({
    page,
    totalPages,
    total,
    pageSize,
    unit = 'transaksi',
    compact = false,
    onChange,
}) {
    const start = total === 0 ? 0 : (page - 1) * pageSize + 1
    const end = Math.min(page * pageSize, total)

    if (compact) {
        return (
            <div className="flex items-center justify-between gap-2 text-xs text-neutral-500 dark:text-neutral-400">
                <span>
                    {start}–{end} dari {total} {unit}
                </span>
                <div className="flex items-center rounded-lg ring-1 ring-black/10 dark:ring-white/10">
                    <button
                        type="button"
                        disabled={page <= 1}
                        onClick={() => onChange(page - 1)}
                        aria-label="Halaman sebelumnya"
                        className="grid h-7 w-7 place-items-center disabled:opacity-40"
                    >
                        <ChevronLeft className="h-4 w-4" />
                    </button>
                    <span className="px-1 font-semibold text-charcoal dark:text-cream">
                        {page} / {totalPages}
                    </span>
                    <button
                        type="button"
                        disabled={page >= totalPages}
                        onClick={() => onChange(page + 1)}
                        aria-label="Halaman berikutnya"
                        className="grid h-7 w-7 place-items-center disabled:opacity-40"
                    >
                        <ChevronRight className="h-4 w-4" />
                    </button>
                </div>
            </div>
        )
    }

    const button =
        'rounded-lg px-3 py-1.5 text-xs font-medium ring-1 ring-black/10 transition hover:bg-cream disabled:opacity-40 dark:ring-white/10 dark:hover:bg-charcoal'

    return (
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-500 dark:text-neutral-400">
            <span>
                Menampilkan {start}–{end} dari {total} {unit}
            </span>
            <div className="flex items-center gap-2">
                <button type="button" className={button} disabled={page <= 1} onClick={() => onChange(page - 1)}>
                    ‹ Sebelumnya
                </button>
                <span className="rounded-lg bg-pumpkin/10 px-3 py-1.5 font-semibold text-pumpkin">
                    {page} / {totalPages}
                </span>
                <button type="button" className={button} disabled={page >= totalPages} onClick={() => onChange(page + 1)}>
                    Berikutnya ›
                </button>
            </div>
        </div>
    )
}