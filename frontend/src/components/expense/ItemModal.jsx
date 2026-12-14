import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { AlertCircle, CheckCircle2, Minus, Plus, Sparkles, X } from 'lucide-react'
import Button from '../ui/Button'
import { DropdownSelect, FormField, Input } from '../ui/Field'
import { CATEGORIES } from '../../constants/categories'
import { USE_MOCK } from '../../lib/env'
import { scanService } from '../../services/scanService'
import { calcSubtotal } from '../../lib/money'
import { formatNumber } from '../../lib/format'
import { validateItem } from '../../lib/validators'

const CATEGORY_OPTIONS = [
    { value: '', label: 'Pilih kategori' },
    ...CATEGORIES.map((category) => ({ value: category, label: category })),
]

function normalizeCategory(value) {
    if (!value) return ''
    const matched = CATEGORIES.find(
        (category) => category.toLowerCase() === String(value).trim().toLowerCase(),
    )
    return matched ?? ''
}

export default function ItemModal({ item, onSave, onClose }) {
    const [form, setForm] = useState(() => ({
        name: item?.name ?? '',
        category: normalizeCategory(item?.category),
        unitPrice: item ? String(item.unitPrice) : '',
        quantity: item ? String(item.quantity) : '1',
    }))
    const [errors, setErrors] = useState({})
    const [classifying, setClassifying] = useState(false)
    const [predictionNotice, setPredictionNotice] = useState(null)

    useEffect(() => {
        function handleKey(event) {
            if (event.key === 'Escape') onClose()
        }
        document.addEventListener('keydown', handleKey)
        return () => document.removeEventListener('keydown', handleKey)
    }, [onClose])

    useEffect(() => {
        if (!predictionNotice) return undefined
        const timer = window.setTimeout(() => {
            setPredictionNotice(null)
        }, 3500)
        return () => window.clearTimeout(timer)
    }, [predictionNotice])

    const quantity = Number(String(form.quantity).replace(',', '.'))
    const subtotal = calcSubtotal(Number.isFinite(quantity) ? quantity : 0, Number(form.unitPrice) || 0)

    function setField(name, value) {
        setForm((current) => ({ ...current, [name]: value }))
        setErrors((current) => ({ ...current, [name]: undefined }))
    }

    function step(delta) {
        const current = Number.isFinite(quantity) ? quantity : 0
        const next = delta < 0 ? Math.max(current + delta, 1) : current + delta
        setField('quantity', String(next))
    }

    async function handlePredictCategory() {
        const text = form.name.trim()
        if (!text) {
            setErrors((current) => ({ ...current, name: 'Isi nama barang dulu untuk prediksi kategori' }))
            return
        }
        setClassifying(true)
        try {
            const predicted = await scanService.classifyItem(text)
            const matched = normalizeCategory(predicted)
            if (matched) {
                setField('category', matched)
                setPredictionNotice({
                    tone: 'success',
                    message: `Kategori diprediksi: ${matched}`,
                })
            } else {
                setPredictionNotice({
                    tone: 'error',
                    message: 'Kategori belum dapat diprediksi otomatis, silakan pilih manual.',
                })
            }
        } catch (err) {
            setPredictionNotice({
                tone: 'error',
                message: err?.message || 'Layanan prediksi AI sedang sibuk, silakan pilih kategori manual.',
            })
        } finally {
            setClassifying(false)
        }
    }

    function handleSubmit(event) {
        event.preventDefault()
        const found = validateItem({ ...form, quantity })
        setErrors(found)
        if (Object.keys(found).length) return
        onSave({
            name: form.name.trim(),
            category: form.category,
            quantity,
            unitPrice: Number(form.unitPrice),
        })
    }

    return createPortal(
        <div
            className="fixed inset-0 z-50 flex items-end justify-center bg-charcoal/55 md:items-center md:p-4"
            role="presentation"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose()
            }}
        >
            {predictionNotice && (
                <div
                    role="status"
                    aria-live="polite"
                    className="fixed top-4 left-1/2 z-60 flex w-[min(92vw,26rem)] -translate-x-1/2 items-center gap-2.5 rounded-2xl border border-black/10 bg-white px-4 py-3 text-xs font-semibold text-charcoal shadow-xl dark:border-white/15 dark:bg-charcoal-card dark:text-cream"
                >
                    {predictionNotice.tone === 'success' ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-leaf" aria-hidden />
                    ) : (
                        <AlertCircle className="h-4 w-4 shrink-0 text-danger" aria-hidden />
                    )}
                    <span className="min-w-0 flex-1">{predictionNotice.message}</span>
                    <button
                        type="button"
                        onClick={() => setPredictionNotice(null)}
                        aria-label="Tutup notifikasi prediksi"
                        className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-neutral-400 transition hover:bg-neutral-100 hover:text-charcoal dark:hover:bg-white/10 dark:hover:text-cream"
                    >
                        <X className="h-3.5 w-3.5" aria-hidden />
                    </button>
                </div>
            )}

            <form
                role="dialog"
                aria-modal="true"
                aria-labelledby="item-modal-title"
                onSubmit={handleSubmit}
                noValidate
                className="max-h-[92dvh] w-full space-y-4 overflow-y-auto rounded-t-3xl bg-white p-6 text-charcoal shadow-xl dark:bg-charcoal-card dark:text-cream md:max-w-md md:rounded-2xl"
            >
                <div className="mx-auto -mt-2 h-1 w-10 rounded-full bg-neutral-300 dark:bg-white/20 md:hidden" aria-hidden />

                <div className="flex items-center justify-between">
                    <h2 id="item-modal-title" className="text-lg font-bold text-charcoal dark:text-cream">
                        {item ? 'Ubah Barang' : 'Tambah Barang'}
                    </h2>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Tutup"
                        className="grid h-8 w-8 place-items-center rounded-full bg-neutral-100 text-charcoal transition hover:bg-neutral-200 dark:bg-white/10 dark:text-cream dark:hover:bg-white/15"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>

                <FormField label="Nama barang" htmlFor="item-name" required error={errors.name}>
                    <Input
                        id="item-name"
                        placeholder="Contoh: Labu Kuning"
                        value={form.name}
                        error={errors.name}
                        onChange={(e) => setField('name', e.target.value)}
                    />
                </FormField>

                <FormField
                    label="Kategori"
                    htmlFor="item-category"
                    required
                    error={errors.category}
                    action={
                        !USE_MOCK && (
                            <button
                                type="button"
                                disabled={classifying}
                                onClick={handlePredictCategory}
                                className="inline-flex items-center gap-1 rounded-lg bg-pumpkin/10 px-2 py-0.5 text-[11px] font-semibold text-pumpkin transition hover:bg-pumpkin/20 disabled:opacity-50"
                            >
                                <Sparkles className="h-3 w-3" aria-hidden />
                                {classifying ? 'Memprediksi...' : 'Prediksi AI'}
                            </button>
                        )
                    }
                >
                    <DropdownSelect
                        id="item-category"
                        value={form.category}
                        error={errors.category}
                        options={CATEGORY_OPTIONS}
                        placeholder="Pilih kategori"
                        onChange={(e) => setField('category', e.target.value)}
                    />
                </FormField>

                <div className="grid grid-cols-2 gap-3">
                    <FormField label="Harga satuan" htmlFor="item-price" required error={errors.unitPrice}>
                        <div className="relative">
                            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm text-neutral-400 dark:text-neutral-400">
                                Rp
                            </span>
                            <Input
                                id="item-price"
                                inputMode="numeric"
                                placeholder="0"
                                className="pl-11 font-mono font-semibold"
                                value={form.unitPrice ? formatNumber(form.unitPrice) : ''}
                                error={errors.unitPrice}
                                onChange={(e) => setField('unitPrice', e.target.value.replace(/\D/g, ''))}
                            />
                        </div>
                    </FormField>

                    <FormField label="Jumlah barang" htmlFor="item-qty" required error={errors.quantity}>
                        <div className="flex items-center rounded-xl border border-black/10 bg-white p-1 dark:border-white/10 dark:bg-charcoal-card">
                            <button
                                type="button"
                                onClick={() => step(-1)}
                                aria-label="Kurangi jumlah"
                                className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-neutral-100 text-charcoal transition hover:bg-neutral-200 dark:bg-white/10 dark:text-cream dark:hover:bg-white/15"
                            >
                                <Minus className="h-4 w-4" />
                            </button>
                            <input
                                id="item-qty"
                                inputMode="decimal"
                                value={form.quantity}
                                onChange={(e) => setField('quantity', e.target.value.replace(/[^\d.,]/g, ''))}
                                className="min-w-0 flex-1 bg-transparent text-center text-sm font-semibold text-charcoal outline-none dark:text-cream"
                            />
                            <button
                                type="button"
                                onClick={() => step(1)}
                                aria-label="Tambah jumlah"
                                className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-pumpkin/10 text-pumpkin transition hover:bg-pumpkin/20"
                            >
                                <Plus className="h-4 w-4" />
                            </button>
                        </div>
                    </FormField>
                </div>

                <FormField label="Subtotal" required>
                    <div className="flex items-center justify-between rounded-xl border border-pumpkin/40 bg-pumpkin/10 px-4 py-3">
                        <span className="flex items-baseline gap-2">
                            <span className="text-xs text-neutral-500 dark:text-neutral-400">Rp</span>
                            <span className="font-mono text-lg font-bold text-pumpkin">{formatNumber(subtotal)}</span>
                        </span>
                        <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-medium text-neutral-500 ring-1 ring-black/10 dark:bg-charcoal-card dark:text-neutral-300 dark:ring-white/10">
                            Otomatis
                        </span>
                    </div>
                </FormField>

                <div className="grid grid-cols-2 gap-3 pt-1">
                    <Button variant="secondary" onClick={onClose}>
                        Batal
                    </Button>
                    <Button type="submit">Simpan Barang</Button>
                </div>
            </form>
        </div>,
        document.body,
    )
}