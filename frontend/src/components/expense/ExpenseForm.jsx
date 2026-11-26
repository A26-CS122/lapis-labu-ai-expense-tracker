import { useRef, useState } from 'react'
import { Paperclip, Plus } from 'lucide-react'
import Button from '../ui/Button'
import { FormField, Input, Select, Textarea } from '../ui/Field'
import { CATEGORIES } from '../../constants/categories'
import { formatBytes, todayISO } from '../../lib/format'
import { validateExpense, validateImageFile } from '../../lib/validators'

export default function ExpenseForm({
    initial,
    initialReceipt = null,
    aiFields = [],
    showAttachment = true,
    submitLabel = 'Simpan Pengeluaran',
    submitting = false,
    onSubmit,
    onCancel,
}) {
    const [values, setValues] = useState(() => ({
        date: initial?.date ?? todayISO(),
        merchant: initial?.merchant ?? '',
        category: initial?.category ?? '',
        amount: initial?.amount ? String(initial.amount) : '',
        note: initial?.note ?? '',
    }))
    const [errors, setErrors] = useState({})
    const [receipt, setReceipt] = useState(initialReceipt)
    const [receiptError, setReceiptError] = useState('')
    const fileInput = useRef(null)

    function setField(name, value) {
        setValues((current) => ({ ...current, [name]: value }))
        setErrors((current) => ({ ...current, [name]: undefined }))
    }

    function handleFile(event) {
        const file = event.target.files?.[0]
        event.target.value = ''
        if (!file) return
        const message = validateImageFile(file)
        if (message) {
            setReceiptError(message)
            return
        }
        setReceiptError('')
        setReceipt({ name: file.name, size: file.size })
    }

    function handleSubmit(event) {
        event.preventDefault()
        const found = validateExpense(values)
        setErrors(found)
        if (Object.keys(found).length) return
        onSubmit({ ...values, amount: Number(values.amount) }, receipt)
    }

    const badgeFor = (field) => {
        if (!aiFields.includes(field)) return null
        return field === 'category' ? 'Disarankan otomatis' : 'Terbaca otomatis'
    }

    return (
        <form onSubmit={handleSubmit} noValidate className="mx-auto max-w-xl space-y-4">
            <FormField label="Tanggal" htmlFor="date" required error={errors.date} badge={badgeFor('date')}>
                <Input
                    id="date"
                    type="date"
                    max={todayISO()}
                    value={values.date}
                    error={errors.date}
                    onChange={(e) => setField('date', e.target.value)}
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

            <FormField label="Kategori" htmlFor="category" required error={errors.category} badge={badgeFor('category')}>
                <Select
                    id="category"
                    value={values.category}
                    error={errors.category}
                    onChange={(e) => setField('category', e.target.value)}
                >
                    <option value="">Pilih kategori</option>
                    {CATEGORIES.map((category) => (
                        <option key={category} value={category}>
                            {category}
                        </option>
                    ))}
                </Select>
            </FormField>

            <FormField label="Jumlah (Rp)" htmlFor="amount" required error={errors.amount} badge={badgeFor('amount')}>
                <div className="relative">
                    <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm text-neutral-400">
                        Rp
                    </span>
                    <Input
                        id="amount"
                        inputMode="numeric"
                        placeholder="0"
                        className="pl-11 font-semibold"
                        value={values.amount ? new Intl.NumberFormat('id-ID').format(Number(values.amount)) : ''}
                        error={errors.amount}
                        onChange={(e) => setField('amount', e.target.value.replace(/\D/g, ''))}
                    />
                </div>
            </FormField>

            <FormField label="Catatan" htmlFor="note">
                <Textarea
                    id="note"
                    placeholder="Contoh: Pembelian labu dan tepung"
                    value={values.note}
                    onChange={(e) => setField('note', e.target.value)}
                />
            </FormField>

            {showAttachment && (
                <div>
                    <p className="mb-1.5 text-xs font-bold uppercase tracking-wide">Lampiran nota (opsional)</p>
                    <input
                        ref={fileInput}
                        type="file"
                        accept="image/jpeg,image/png"
                        className="hidden"
                        onChange={handleFile}
                    />
                    {receipt ? (
                        <div className="flex items-center gap-3 rounded-xl bg-white p-3 ring-1 ring-black/10 dark:bg-charcoal-card dark:ring-white/10">
                            <Paperclip className="h-5 w-5 shrink-0 text-pumpkin" aria-hidden />
                            <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-semibold">{receipt.name}</p>
                                {receipt.size ? (
                                    <p className="text-xs text-neutral-500 dark:text-neutral-400">{formatBytes(receipt.size)}</p>
                                ) : null}
                            </div>
                            <button type="button" onClick={() => setReceipt(null)} className="text-xs font-semibold text-danger">
                                Hapus
                            </button>
                        </div>
                    ) : (
                        <button
                            type="button"
                            onClick={() => fileInput.current.click()}
                            className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-pumpkin/60 bg-pumpkin/5 py-3 text-sm font-semibold transition hover:bg-pumpkin/10"
                        >
                            <Plus className="h-4 w-4" aria-hidden />
                            Unggah Nota
                        </button>
                    )}
                    {receiptError ? (
                        <p role="alert" className="mt-1.5 text-xs text-danger">
                            {receiptError}
                        </p>
                    ) : (
                        <p className="mt-1.5 text-xs text-neutral-500 dark:text-neutral-400">JPG / PNG · maks. 10 MB</p>
                    )}
                </div>
            )}

            <p className="text-xs text-neutral-500 dark:text-neutral-400">* Wajib diisi</p>

            <div className="grid grid-cols-[1fr_2fr] gap-3 pt-2">
                <Button variant="secondary" onClick={onCancel} disabled={submitting}>
                    Batal
                </Button>
                <Button type="submit" loading={submitting}>
                    {submitLabel}
                </Button>
            </div>
        </form>
    )
}