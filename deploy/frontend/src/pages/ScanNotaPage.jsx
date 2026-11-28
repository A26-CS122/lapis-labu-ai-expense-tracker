import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Camera, Image as ImageIcon, ScanLine } from 'lucide-react'
import ExpenseForm from '../components/expense/ExpenseForm'
import Button, { LinkButton } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Notice } from '../components/ui/Feedback'
import Spinner from '../components/ui/Spinner'
import { useToast } from '../context/ToastContext'
import { expenseService } from '../services/expenseService'
import { scanService } from '../services/scanService'
import { validateImageFile } from '../lib/validators'

const STEPS = ['Ambil atau unggah foto nota', 'Tinjau hasil dan koreksi isian', 'Simpan sebagai pengeluaran']

export default function ScanNotaPage() {
  const navigate = useNavigate()
  const toast = useToast()
  const cameraInput = useRef(null)
  const galleryInput = useRef(null)
  const [file, setFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [status, setStatus] = useState('idle') // idle | reading | done | error
  const [fileError, setFileError] = useState('')
  const [result, setResult] = useState(null)
  const [saving, setSaving] = useState(false)

  useEffect(
    () => () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    },
    [previewUrl],
  )

  async function handleFile(event) {
    const picked = event.target.files?.[0]
    event.target.value = ''
    if (!picked) return

    const message = validateImageFile(picked)
    if (message) {
      setFileError(message)
      return
    }

    setFileError('')
    setFile(picked)
    setPreviewUrl(URL.createObjectURL(picked))
    setResult(null)
    setStatus('reading')

    try {
      setResult(await scanService.scan(picked))
      setStatus('done')
    } catch {
      setStatus('error')
    }
  }

  function reset() {
    setFile(null)
    setPreviewUrl('')
    setResult(null)
    setStatus('idle')
  }

  async function handleSave(values) {
    setSaving(true)
    try {
      await expenseService.create({
        ...values,
        source: 'Pindai Nota',
        receipt: { name: file.name, size: file.size },
      })
      toast.success('Pengeluaran berhasil disimpan')
      navigate('/')
    } catch {
      toast.error('Gagal menyimpan, coba lagi')
    } finally {
      setSaving(false)
    }
  }

  const reading = status === 'reading'

  return (
    <div className="mx-auto max-w-xl space-y-4">
      <p className="text-sm text-neutral-600 dark:text-neutral-300">Posisikan nota di dalam bingkai.</p>

      <Card className="space-y-4">
        <div className="relative mx-auto aspect-3/4 w-full max-w-sm overflow-hidden rounded-xl bg-charcoal">
          {previewUrl ? (
            <img src={previewUrl} alt="Foto nota" className="h-full w-full object-contain" />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2 text-neutral-300">
              <ScanLine className="h-10 w-10" aria-hidden />
              <p className="text-sm">Pastikan teks terlihat jelas</p>
            </div>
          )}
          {reading && (
            <div className="absolute inset-0 grid place-items-center bg-charcoal/70 text-white">
              <div className="flex flex-col items-center gap-2">
                <Spinner className="h-8 w-8" />
                <p className="text-sm font-medium">Sedang membaca nota...</p>
              </div>
            </div>
          )}
        </div>

        <input ref={cameraInput} type="file" accept="image/jpeg,image/png" capture="environment" className="hidden" onChange={handleFile} />
        <input ref={galleryInput} type="file" accept="image/jpeg,image/png" className="hidden" onChange={handleFile} />

        <div className="grid grid-cols-2 gap-3">
          <Button disabled={reading} onClick={() => cameraInput.current.click()}>
            <Camera className="h-4 w-4" aria-hidden />
            {file ? 'Ambil Ulang' : 'Ambil Foto'}
          </Button>
          <Button variant="secondary" disabled={reading} onClick={() => galleryInput.current.click()}>
            <ImageIcon className="h-4 w-4" aria-hidden />
            Galeri
          </Button>
        </div>

        {fileError ? (
          <p role="alert" className="text-xs text-danger">{fileError}</p>
        ) : (
          <p className="text-xs text-neutral-500 dark:text-neutral-400">JPG / PNG · maks. 10 MB</p>
        )}
      </Card>

      {status === 'idle' && (
        <Card>
          <ol className="space-y-3 text-sm">
            {STEPS.map((step, index) => (
              <li key={step} className="flex items-center gap-3">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-pumpkin text-xs font-bold text-white">
                  {index + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
          <LinkButton to="/manual" variant="secondary" className="mt-4 w-full">
            Nota tidak ada? Isi Manual
          </LinkButton>
        </Card>
      )}

      {status === 'error' && (
        <>
          <Notice tone="error" title="Nota sulit dibaca">
            Coba foto ulang dengan pencahayaan lebih terang, atau isi secara manual.
          </Notice>
          <LinkButton to="/manual" variant="secondary" className="w-full">
            Isi Manual
          </LinkButton>
        </>
      )}

      {status === 'done' && result && (
        <>
          <Notice tone="success" title="Nota berhasil dibaca" />
          <Notice tone="info" title="Periksa kembali hasil bacaan">
            Hasil dibaca otomatis dari foto nota. Perbaiki jika ada yang salah.
          </Notice>
          <ExpenseForm
            key={previewUrl}
            initial={result}
            aiFields={['date', 'merchant', 'amount', 'category']}
            showAttachment={false}
            submitting={saving}
            onSubmit={handleSave}
            onCancel={reset}
          />
        </>
      )}
    </div>
  )
}