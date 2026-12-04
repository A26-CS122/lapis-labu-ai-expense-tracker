import { useState } from 'react'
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
    const safeTotalPages = Math.max(totalPages || 1, 1)
    const start = total === 0 ? 0 : (page - 1) * pageSize + 1
    const end = Math.min(page * pageSize, total)
    const [draftPage, setDraftPage] = useState(null)

    const displayPage = draftPage ?? String(page)

    function commitPage(raw) {
        const cleaned = String(raw ?? '').replace(/\D/g, '')
        setDraftPage(null)
        if (!cleaned) return
        const parsed = Number(cleaned)
        const clamped = Math.min(Math.max(parsed, 1), safeTotalPages)
        if (clamped !== page) {
            onChange(clamped)
        }
    }

    function handleKeyDown(e) {
        if (e.key === 'Enter') {
            e.preventDefault()
            commitPage(draftPage ?? String(page))
        } else if (e.key === 'Escape') {
            setDraftPage(null)
        }
    }

    if (compact) {
        return (
            <div className="flex items-center justify-between gap-2 text-xs text-neutral-500 dark:text-neutral-400">
                <span>
                    {start}–{end} dari {total} {unit}
                </span>
                <div className="flex items-center gap-1 rounded-lg p-0.5 ring-1 ring-black/10 dark:ring-white/10">
                    <button
                        type="button"
                        disabled={page <= 1}
                        onClick={() => onChange(page - 1)}
                        aria-label="Halaman sebelumnya"
                        className="grid h-7 w-7 place-items-center rounded-md disabled:opacity-40"
                    >
                        <ChevronLeft className="h-4 w-4" />
                    </button>
                    <span className="flex items-center gap-1 px-1 font-semibold text-charcoal dark:text-cream">
                        <input
                            type="text"
                            inputMode="numeric"
                            aria-label="Nomor halaman"
                            value={displayPage}
                            onChange={(e) => setDraftPage(e.target.value.replace(/\D/g, ''))}
                            onBlur={(e) => commitPage(e.target.value)}
                            onKeyDown={handleKeyDown}
                            className="h-6 w-8 rounded border border-black/15 bg-white text-center text-xs font-bold text-pumpkin outline-none focus:border-pumpkin dark:border-white/15 dark:bg-charcoal-card"
                        />
                        <span>/ {safeTotalPages}</span>
                    </span>
                    <button
                        type="button"
                        disabled={page >= safeTotalPages}
                        onClick={() => onChange(page + 1)}
                        aria-label="Halaman berikutnya"
                        className="grid h-7 w-7 place-items-center rounded-md disabled:opacity-40"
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
                <span className="flex items-center gap-1.5 rounded-lg bg-pumpkin/10 px-2.5 py-1 font-semibold text-pumpkin">
                    <input
                        type="text"
                        inputMode="numeric"
                        aria-label="Nomor halaman"
                        value={displayPage}
                        onChange={(e) => setDraftPage(e.target.value.replace(/\D/g, ''))}
                        onBlur={(e) => commitPage(e.target.value)}
                        onKeyDown={handleKeyDown}
                        className="h-6 w-10 rounded border border-pumpkin/30 bg-white text-center text-xs font-bold text-pumpkin outline-none focus:border-pumpkin dark:bg-charcoal-card"
                    />
                    <span>/ {safeTotalPages}</span>
                </span>
                <button
                    type="button"
                    className={button}
                    disabled={page >= safeTotalPages}
                    onClick={() => onChange(page + 1)}
                >
                    Berikutnya ›
                </button>
            </div>
        </div>
    )
}