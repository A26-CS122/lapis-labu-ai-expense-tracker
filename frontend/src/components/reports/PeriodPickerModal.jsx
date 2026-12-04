import { useState } from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import Button from '../ui/Button'
import { addDays, monthRange, todayISO } from '../../lib/format'

const MONTHS = [
    { idx: 0, short: 'Jan' },
    { idx: 1, short: 'Feb' },
    { idx: 2, short: 'Mar' },
    { idx: 3, short: 'Apr' },
    { idx: 4, short: 'Mei' },
    { idx: 5, short: 'Jun' },
    { idx: 6, short: 'Jul' },
    { idx: 7, short: 'Agu' },
    { idx: 8, short: 'Sep' },
    { idx: 9, short: 'Okt' },
    { idx: 10, short: 'Nov' },
    { idx: 11, short: 'Des' },
]

function parseYMD(ymd) {
    const [y, m] = String(ymd || todayISO()).split('-').map(Number)
    return {
        year: y || 2026,
        monthIndex: Math.min(Math.max((m || 1) - 1, 0), 11),
    }
}

function toMonthValue(year, monthIndex) {
    return `${year}-${String(monthIndex + 1).padStart(2, '0')}`
}

function PeriodPickerDialog({ period, initialFrom, onClose, onConfirm }) {
    const startSeed = initialFrom || todayISO()
    const parsed = parseYMD(startSeed)

    const [pickerYear, setPickerYear] = useState(parsed.year)
    const [selectedMonthIdx, setSelectedMonthIdx] = useState(parsed.monthIndex)
    const [singleDate, setSingleDate] = useState(startSeed)
    const [customFrom, setCustomFrom] = useState(startSeed)
    const [customTo, setCustomTo] = useState(addDays(startSeed, 6))

    function handleChangeFrom(nextFrom) {
        if (!nextFrom) return
        setCustomFrom(nextFrom)
        if (period === 'weekly') {
            setCustomTo(addDays(nextFrom, 6))
        }
    }

    function handleChangeTo(nextTo) {
        if (!nextTo) return
        setCustomTo(nextTo)
        if (period === 'weekly') {
            setCustomFrom(addDays(nextTo, -6))
        }
    }

    function handleConfirm() {
        if (period === 'daily') {
            const chosen = singleDate || todayISO()
            onConfirm({ mode: 'daily', from: chosen, to: chosen, refDate: chosen })
            return
        }

        if (period === 'monthly') {
            const range = monthRange(toMonthValue(pickerYear, selectedMonthIdx))
            onConfirm({ mode: 'monthly', from: range.from, to: range.to, refDate: range.from })
            return
        }

        const start = customFrom || todayISO()
        const end = addDays(start, 6)
        onConfirm({ mode: 'weekly', from: start, to: end, refDate: start })
    }

    const title =
        period === 'daily'
            ? 'Pilih Tanggal'
            : period === 'monthly'
                ? 'Pilih Bulan'
                : 'Pilih Rentang'

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-0 backdrop-blur-[1px] sm:items-center sm:p-4"
            onClick={onClose}
        >
            <div
                className="w-full max-w-md overflow-hidden rounded-t-3xl bg-white text-charcoal shadow-2xl dark:bg-charcoal-card dark:text-cream sm:rounded-2xl"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex items-center justify-between border-b border-black/10 px-4 py-3.5 dark:border-white/10">
                    <span className="text-sm font-semibold text-pumpkin">{title}</span>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Tutup pemilih periode"
                        className="flex h-7 w-7 items-center justify-center rounded-full text-neutral-500 transition hover:bg-black/5 hover:text-charcoal dark:text-neutral-400 dark:hover:bg-white/5 dark:hover:text-cream"
                    >
                        <X className="h-5 w-5" aria-hidden />
                    </button>
                </div>

                <div className="p-4 sm:p-5">
                    {period === 'daily' && (
                        <div>
                            <label className="mb-1 block text-xs font-semibold text-neutral-600 dark:text-neutral-300">
                                Tanggal
                            </label>
                            <input
                                type="date"
                                value={singleDate}
                                onChange={(e) => setSingleDate(e.target.value)}
                                className="w-full rounded-xl border border-black/15 bg-cream/60 px-3 py-2.5 text-sm dark:border-white/15 dark:bg-white/5"
                            />
                        </div>
                    )}

                    {period === 'monthly' && (
                        <div>
                            <div className="mb-4 flex items-center justify-between px-2">
                                <button
                                    type="button"
                                    onClick={() => setPickerYear((y) => y - 1)}
                                    aria-label="Tahun sebelumnya"
                                    className="grid h-8 w-8 place-items-center rounded-full bg-cream text-charcoal transition hover:bg-pumpkin/15 dark:bg-white/10 dark:text-cream"
                                >
                                    <ChevronLeft className="h-4 w-4" aria-hidden />
                                </button>
                                <span className="text-base font-bold tracking-wide">{pickerYear}</span>
                                <button
                                    type="button"
                                    onClick={() => setPickerYear((y) => y + 1)}
                                    aria-label="Tahun berikutnya"
                                    className="grid h-8 w-8 place-items-center rounded-full bg-cream text-charcoal transition hover:bg-pumpkin/15 dark:bg-white/10 dark:text-cream"
                                >
                                    <ChevronRight className="h-4 w-4" aria-hidden />
                                </button>
                            </div>

                            <div className="grid grid-cols-3 gap-2.5">
                                {MONTHS.map((m) => {
                                    const active = selectedMonthIdx === m.idx
                                    return (
                                        <button
                                            key={m.short}
                                            type="button"
                                            onClick={() => setSelectedMonthIdx(m.idx)}
                                            className={`rounded-xl py-2.5 text-sm font-semibold transition ${active
                                                ? 'bg-pumpkin text-white shadow-sm'
                                                : 'bg-cream/80 text-neutral-700 hover:bg-pumpkin/10 hover:text-pumpkin dark:bg-white/5 dark:text-neutral-200 dark:hover:bg-pumpkin/20'
                                                }`}
                                        >
                                            {m.short}
                                        </button>
                                    )
                                })}
                            </div>
                        </div>
                    )}

                    {period === 'weekly' && (
                        <div className="space-y-3">
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-neutral-600 dark:text-neutral-300">
                                    Dari Tanggal
                                </label>
                                <input
                                    type="date"
                                    value={customFrom}
                                    onChange={(e) => handleChangeFrom(e.target.value)}
                                    className="w-full rounded-xl border border-black/15 bg-cream/60 px-3 py-2.5 text-sm dark:border-white/15 dark:bg-white/5"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-neutral-600 dark:text-neutral-300">
                                    Sampai Tanggal
                                </label>
                                <input
                                    type="date"
                                    value={customTo}
                                    onChange={(e) => handleChangeTo(e.target.value)}
                                    className="w-full rounded-xl border border-black/15 bg-cream/60 px-3 py-2.5 text-sm dark:border-white/15 dark:bg-white/5"
                                />
                            </div>
                        </div>
                    )}

                    <Button type="button" onClick={handleConfirm} className="mt-5 w-full py-3 text-sm font-semibold">
                        Konfirmasi
                    </Button>
                </div>
            </div>
        </div>
    )
}

export default function PeriodPickerModal({
    open,
    period = 'monthly',
    initialFrom,
    onClose,
    onConfirm,
}) {
    if (!open) return null

    return (
        <PeriodPickerDialog
            key={`${period}|${initialFrom || ''}`}
            period={period}
            initialFrom={initialFrom}
            onClose={onClose}
            onConfirm={onConfirm}
        />
    )
}