import { useMemo, useRef, useState } from 'react'
import { CircleCheck, ImagePlus, Lightbulb, Lock, Paperclip, Pencil, Plus, Save, Trash2 } from 'lucide-react'
import Button from '../ui/Button'
import DateField from '../ui/DateField'
import { FormField, Input, Textarea } from '../ui/Field'
import { useToast } from '../../context/ToastContext'
import { calcSubtotal, calcTotal } from '../../lib/money'
import { createReceiptPreview } from '../../lib/image'
import { formatBytes, formatDateMedium, formatNumber, formatRupiah, todayISO } from '../../lib/format'
import { validateExpense, validateImageFile } from '../../lib/validators'
import CategoryIcon from './CategoryIcon'
import ItemModal from './ItemModal'

const GUIDE = {
    create: [
        'Isi **tanggal dan nama toko** sesuai bukti transaksi resmi atau kuitansi fisik.',
        'Tambahkan rincian barang beserta kuantitas dan **kategori tiap item** produksi.',
        'Periksa **total harga otomatis** sebelum menekan tombol simpan.',
        'Lampirkan **foto nota fisik** jika tersedia agar mempermudah rekonsiliasi bulanan.',
    ],
    edit: [
        'Isi **tanggal dan nama toko** sesuai dengan nota resmi yang valid.',
        'Perbarui **rincian barang**, kuantitas, atau kategori jika ada penyesuaian pesanan.',
        'Periksa kalkulasi **total harga otomatis** sebelum menyimpan.',
        'Lampirkan atau ganti **foto nota** berkualitas jelas untuk kebutuhan rekonsiliasi audit.',
    ],
}

const UNREADABLE_VALUES = new Set(['', '-', 'tidak terbaca', 'unknown', 'null', 'undefined', 'n/a'])

function cleanPrefillText(value) {
    if (typeof value !== 'string') return ''
    const trimmed = value.trim()
    return UNREADABLE_VALUES.has(trimmed.toLowerCase()) ? '' : trimmed
}

function renderBold(text) {
    return text.split('**').map((part, index) => (index % 2 ? <strong key={index}>{part}</strong> : part))
}

function resolveStringUrl(val) {
    if (!val) return ''
    if (typeof val === 'string') return val.trim()
    if (typeof val === 'object') {
        const nested = val.preview || val.dataUrl || val.url || val.src || ''
        return typeof nested === 'string' ? nested.trim() : ''
    }
    return ''
}

function fileToDataUrl(file) {
    return new Promise((resolve) => {
        const reader = new FileReader()
        reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '')
        reader.onerror = () => resolve('')
        reader.readAsDataURL(file)
    })
}

async function resolveUploadedPreview(file) {
    try {
        const generated = resolveStringUrl(await createReceiptPreview(file))
        if (generated) return generated
    } catch {
        // fallback ke data URL / object URL
    }
    const dataUrl = await fileToDataUrl(file)
    return dataUrl || URL.createObjectURL(file)
}

function normalizeReceipt(raw) {
    if (!raw) return null
    if (typeof raw === 'string') {
        const trimmed = raw.trim()
        if (!trimmed) return null
        return {
            name: trimmed.split('/').pop()?.split('?')[0] || 'nota.jpg',
            preview: trimmed,
            url: trimmed,
        }
    }
    const preview =
        resolveStringUrl(raw.preview) ||
        resolveStringUrl(raw.url) ||
        resolveStringUrl(raw.previewUrl) ||
        resolveStringUrl(raw.preview_url) ||
        resolveStringUrl(raw.imageUrl) ||
        resolveStringUrl(raw.image_url) ||
        resolveStringUrl(raw.dataUrl) ||
        resolveStringUrl(raw.data_url) ||
        resolveStringUrl(raw.src) ||
        ''

    return {
        ...raw,
        name: raw.name || raw.fileName || raw.filename || (preview ? preview.split('/').pop()?.split('?')[0] : '') || 'nota.jpg',
        preview,
    }
}

export default function ExpenseForm({
    initial,
    initialReceipt = null,
    aiFields = [],
    mode = 'create',
    submitting = false,
    onSubmit,
    onCancel,
}) {
    const toast = useToast()
    const isEdit = mode === 'edit'

    const initialValues = useMemo(
        () => ({
            date: initial?.date ?? todayISO(),
            merchant: cleanPrefillText(initial?.merchant),
            note: cleanPrefillText(initial?.note),
        }),
        [initial?.date, initial?.merchant, initial?.note],
    )

    const initialItems = useMemo(
        () =>
            (initial?.items ?? []).map(({ name, category, quantity, unitPrice }) => ({
                name,
                category,
                quantity,
                unitPrice,
            })),
        [initial?.items],
    )

    const normalizedInitialReceipt = useMemo(
        () => normalizeReceipt(initialReceipt),
        [initialReceipt],
    )

    const [values, setValues] = useState(initialValues)
    const [items, setItems] = useState(initialItems)
    const [errors, setErrors] = useState({})
    const [receipt, setReceipt] = useState(normalizedInitialReceipt)
    const [receiptFile, setReceiptFile] = useState(null)
    const [receiptError, setReceiptError] = useState('')
    const [imgBroken, setImgBroken] = useState(false)
    const [modal, setModal] = useState(null)
    const fileInput = useRef(null)

    const total = calcTotal(items)
    const badgeFor = (field) => (aiFields.includes(field) ? 'Terbaca' : null)

    const hasUnsavedChanges = useMemo(() => {
        const valuesChanged =
            values.date !== initialValues.date ||
            values.merchant !== initialValues.merchant ||
            values.note !== initialValues.note

        const itemsChanged = JSON.stringify(items) !== JSON.stringify(initialItems)

        const currentReceiptKey = receiptFile
            ? `file:${receiptFile.name}:${receiptFile.size}:${receiptFile.lastModified}`
            : receipt
                ? `existing:${receipt.name || ''}:${receipt.size || ''}:${receipt.preview || ''}`
                : 'none'

        const initialReceiptKey = normalizedInitialReceipt
            ? `existing:${normalizedInitialReceipt.name || ''}:${normalizedInitialReceipt.size || ''}:${normalizedInitialReceipt.preview || ''}`
            : 'none'

        return valuesChanged || itemsChanged || currentReceiptKey !== initialReceiptKey || aiFields.length > 0
    }, [values, items, receipt, receiptFile, initialValues, initialItems, normalizedInitialReceipt, aiFields.length])

    function handleCancelClick() {
        onCancel?.(hasUnsavedChanges)
    }

    function setField(name, value) {
        setValues((current) => ({ ...current, [name]: value }))
        setErrors((current) => ({ ...current, [name]: undefined }))
    }

    function saveItem(item) {
        const index = modal.index
        setItems((current) =>
            index === null ? [...current, item] : current.map((existing, i) => (i === index ? item : existing)),
        )
        setErrors((current) => ({ ...current, items: undefined, total: undefined }))
        setModal(null)
    }

    function removeItem(index) {
        setItems((current) => current.filter((_, i) => i !== index))
    }

    function handleRemoveReceipt() {
        setReceipt(null)
        setReceiptFile(null)
        setReceiptError('')
        setImgBroken(false)
    }

    async function handleFile(event) {
        const file = event.target.files?.[0]
        event.target.value = ''
        if (!file) return
        const message = validateImageFile(file)
        if (message) {
            setReceiptError(message)
            return
        }
        setReceiptError('')
        setImgBroken(false)

        const preview = await resolveUploadedPreview(file)

        setReceiptFile(file)
        setReceipt({
            name: file.name,
            size: file.size,
            preview,
            url: preview,
            date: todayISO(),
        })
        if (!isEdit) toast.success('Nota berhasil diunggah')
    }

    function handleSubmit(event) {
        event.preventDefault()
        const found = validateExpense({ ...values, items })
        setErrors(found)
        if (Object.keys(found).length) return
        onSubmit({ ...values, items, receiptFile }, receipt)
    }

    const receiptMeta = receipt
        ? [receipt.size ? formatBytes(receipt.size) : null, isEdit && receipt.date ? formatDateMedium(receipt.date) : null]
            .filter(Boolean)
            .join(' · ')
        : ''
    const guide = isEdit ? GUIDE.edit : GUIDE.create
    const previewSrc = resolveStringUrl(receipt?.preview || receipt?.url)

    return (
        <>
            <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
                <form
                    onSubmit={handleSubmit}
                    noValidate
                    className="min-w-0 space-y-4 text-charcoal dark:text-cream md:rounded-2xl md:bg-white md:p-6 md:shadow-sm md:ring-1 md:ring-black/5 dark:md:bg-charcoal-card dark:md:ring-white/10"
                >
                    <h2 className="hidden text-lg font-bold md:block">Informasi Pengeluaran</h2>

                    <div className="grid gap-4 md:grid-cols-2">
                        <FormField label="Tanggal" htmlFor="date" required error={errors.date} badge={badgeFor('date')}>
                            <DateField
                                id="date"
                                max={todayISO()}
                                value={values.date}
                                error={errors.date}
                                onChange={(value) => setField('date', value)}
                            />
                        </FormField>
                        <FormField label="Nama toko / pemasok" htmlFor="merchant" required error={errors.merchant} badge={badgeFor('merchant')}>
                            <Input
                                id="merchant"
                                placeholder="Masukkan nama toko atau pemasok"
                                value={values.merchant}
                                error={errors.merchant}
                                onChange={(e) => setField('merchant', e.target.value)}
                            />
                        </FormField>
                    </div>

                    <FormField
                        label="Daftar barang"
                        required
                        error={errors.items}
                        badge={badgeFor('items')}
                        action={
                            <button
                                type="button"
                                onClick={() => setModal({ index: null })}
                                className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-pumpkin/60 px-2.5 py-1 text-xs font-semibold text-pumpkin transition hover:bg-pumpkin/10"
                            >
                                <Plus className="h-3 w-3" aria-hidden />
                                Tambah Barang
                            </button>
                        }
                    >
                        {items.length === 0 ? (
                            <div
                                className={`rounded-xl border border-dashed p-5 text-center text-sm text-neutral-500 dark:text-neutral-400 ${errors.items ? 'border-danger' : 'border-black/15 dark:border-white/15'
                                    }`}
                            >
                                Belum ada barang yang ditambahkan
                            </div>
                        ) : (
                            <ul className="space-y-2">
                                {items.map((item, index) => (
                                    <li
                                        key={`${index}-${item.name}`}
                                        className="flex items-center gap-3 rounded-xl bg-white p-3 ring-1 ring-black/10 dark:bg-charcoal-card dark:ring-white/10"
                                    >
                                        <div className="hidden h-10 w-10 shrink-0 place-items-center rounded-lg bg-pumpkin/10 text-pumpkin md:grid">
                                            <CategoryIcon category={item.category} />
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => setModal({ index })}
                                            aria-label={`Ubah ${item.name}`}
                                            className="min-w-0 flex-1 text-left"
                                        >
                                            <span className="flex flex-wrap items-center gap-2 text-sm font-semibold">
                                                {item.name}
                                                <span className="rounded-md bg-pumpkin/10 px-1.5 py-0.5 text-[10px] font-semibold text-pumpkin md:font-bold md:uppercase md:tracking-wide">
                                                    {item.category}
                                                </span>
                                            </span>
                                            <span className="block font-mono text-xs text-neutral-500 dark:text-neutral-400">
                                                {item.quantity} x {formatRupiah(item.unitPrice)}
                                            </span>
                                        </button>
                                        <p className="whitespace-nowrap font-mono text-sm font-bold">
                                            {formatRupiah(calcSubtotal(item.quantity, item.unitPrice))}
                                        </p>
                                        {isEdit && (
                                            <button
                                                type="button"
                                                onClick={() => setModal({ index })}
                                                aria-label={`Ubah ${item.name}`}
                                                className="text-neutral-400 transition hover:text-pumpkin"
                                            >
                                                <Pencil className="h-4 w-4" />
                                            </button>
                                        )}
                                        <button
                                            type="button"
                                            onClick={() => removeItem(index)}
                                            aria-label={`Hapus ${item.name}`}
                                            className="text-neutral-400 transition hover:text-danger"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </FormField>

                    <FormField label="Total harga" required error={errors.total} badge={badgeFor('total')}>
                        <div
                            className={`flex items-center justify-between rounded-xl border bg-[#f6efe3] px-4 py-3 dark:bg-white/5 ${errors.total
                                ? 'border-danger'
                                : aiFields.includes('total')
                                    ? 'border-pumpkin ring-2 ring-pumpkin/20'
                                    : 'border-black/10 dark:border-white/10'
                                }`}
                        >
                            <span className="flex items-baseline gap-2">
                                <span className="text-xs text-neutral-500 dark:text-neutral-400">Rp</span>
                                <span className="font-mono text-lg font-bold">{formatNumber(total)}</span>
                            </span>
                            <span className="flex items-center gap-1 text-xs text-neutral-500 dark:text-neutral-400">
                                <span className="hidden md:inline">Otomatis</span>
                                <Lock className="h-3.5 w-3.5" aria-hidden />
                            </span>
                        </div>
                    </FormField>

                    <FormField label="Catatan" htmlFor="note">
                        <Textarea
                            id="note"
                            placeholder="Catatan tambahan (opsional)"
                            value={values.note}
                            onChange={(e) => setField('note', e.target.value)}
                        />
                    </FormField>

                    <div>
                        <p className="mb-1.5 text-xs font-bold uppercase tracking-wide">Lampiran nota (opsional)</p>
                        <input ref={fileInput} type="file" accept="image/jpeg,image/png" className="hidden" onChange={handleFile} />

                        {receipt ? (
                            <div className="flex items-center gap-3 rounded-xl bg-[#f6efe3] p-3 dark:bg-white/5">
                                <div className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-lg bg-white text-pumpkin ring-1 ring-black/10 dark:bg-charcoal-card dark:ring-white/10">
                                    {previewSrc && !imgBroken ? (
                                        <img
                                            src={previewSrc}
                                            alt={receipt.name || 'Lampiran nota'}
                                            onError={() => setImgBroken(true)}
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <Paperclip className="h-5 w-5" aria-hidden />
                                    )}
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-semibold">{receipt.name}</p>
                                    <p className="text-xs text-neutral-500 dark:text-neutral-400">{receiptMeta}</p>
                                </div>
                                {isEdit ? (
                                    <>
                                        <button
                                            type="button"
                                            onClick={() => fileInput.current.click()}
                                            className="shrink-0 text-xs font-semibold text-pumpkin"
                                        >
                                            Ganti
                                        </button>
                                        <button type="button" onClick={handleRemoveReceipt} aria-label="Hapus lampiran" className="shrink-0">
                                            <Trash2 className="h-4 w-4 text-danger" />
                                        </button>
                                    </>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={handleRemoveReceipt}
                                        className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-danger"
                                    >
                                        <Trash2 className="h-3.5 w-3.5" aria-hidden />
                                        Hapus
                                    </button>
                                )}
                            </div>
                        ) : (
                            <button
                                type="button"
                                onClick={() => fileInput.current.click()}
                                className="flex w-full items-center justify-center gap-3 rounded-xl border-2 border-dashed border-pumpkin/60 bg-pumpkin/5 py-3 transition hover:bg-pumpkin/10 md:py-4"
                            >
                                <span className="hidden h-10 w-10 place-items-center rounded-lg bg-pumpkin/10 text-pumpkin md:grid">
                                    <ImagePlus className="h-5 w-5" aria-hidden />
                                </span>
                                <span className="grid h-5 w-5 place-items-center rounded-full bg-pumpkin/15 text-pumpkin md:hidden">
                                    <Plus className="h-3 w-3" aria-hidden />
                                </span>
                                <span className="text-left">
                                    <span className="block text-sm font-semibold">Unggah Nota</span>
                                    <span className="hidden text-xs text-neutral-500 dark:text-neutral-400 md:block">
                                        JPG / PNG · maks. 10 MB
                                    </span>
                                </span>
                            </button>
                        )}

                        {receiptError ? (
                            <p role="alert" className="mt-1.5 text-xs text-danger">
                                {receiptError}
                            </p>
                        ) : (
                            <p
                                className={`mt-1.5 text-xs text-neutral-500 dark:text-neutral-400 ${receipt ? '' : 'md:hidden'}`}
                            >
                                JPG / PNG · maks. 10 MB
                            </p>
                        )}
                    </div>

                    <div className="grid grid-cols-[1fr_2fr] gap-3 pt-2 md:grid-cols-[auto_1fr]">
                        <Button variant="secondary" onClick={handleCancelClick} disabled={submitting}>
                            Batal
                        </Button>
                        <Button type="submit" loading={submitting}>
                            {isEdit ? (
                                <CircleCheck className="hidden h-4 w-4 md:block" aria-hidden />
                            ) : (
                                <Save className="hidden h-4 w-4 md:block" aria-hidden />
                            )}
                            {isEdit ? 'Simpan Perubahan' : 'Simpan Pengeluaran'}
                        </Button>
                    </div>
                </form>

                <aside className="hidden rounded-2xl bg-white p-5 text-charcoal shadow-sm ring-1 ring-black/5 dark:bg-charcoal-card dark:text-cream dark:ring-white/10 md:block">
                    <div className="mb-4 flex items-center gap-3 border-b border-black/5 pb-4 dark:border-white/10">
                        <div className="grid h-9 w-9 place-items-center rounded-full bg-pumpkin/10 text-pumpkin">
                            <Lightbulb className="h-4 w-4" aria-hidden />
                        </div>
                        <div>
                            <p className="font-semibold">Panduan</p>
                            <p className="text-xs text-neutral-500 dark:text-neutral-400">Pedoman pencatatan harian</p>
                        </div>
                    </div>
                    <ol className="space-y-4 text-xs text-neutral-600 dark:text-neutral-300">
                        {guide.map((step, index) => (
                            <li key={step} className="flex gap-3">
                                <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-pumpkin/10 text-[10px] font-bold text-pumpkin">
                                    {index + 1}
                                </span>
                                <span>{renderBold(step)}</span>
                            </li>
                        ))}
                    </ol>
                </aside>
            </div>

            {modal && (
                <ItemModal
                    key={modal.index ?? 'new'}
                    item={modal.index === null ? null : items[modal.index]}
                    onSave={saveItem}
                    onClose={() => setModal(null)}
                />
            )}
        </>
    )
}