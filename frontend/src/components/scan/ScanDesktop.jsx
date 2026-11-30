import { useRef, useState } from 'react'
import { FileText, Info, Upload } from 'lucide-react'
import Button, { LinkButton } from '../ui/Button'
import { Card } from '../ui/Card'
import { Notice } from '../ui/Feedback'
import Spinner from '../ui/Spinner'

const STEPS = [
    { title: 'Unggah nota', text: 'Pilih gambar foto nota dari perangkat.' },
    { title: 'Tinjau hasil', text: 'Koreksi tanggal, daftar barang, dan nominal pada formulir Input Manual.' },
    { title: 'Simpan pengeluaran', text: 'Data muncul di laporan setelah disimpan.' },
]

export default function ScanDesktop({ status, fileError, receipt, onFile, onReview }) {
    const fileInput = useRef(null)
    const [dragging, setDragging] = useState(false)
    const reading = status === 'reading'

    function handleInput(event) {
        const file = event.target.files?.[0]
        event.target.value = ''
        if (file) onFile(file)
    }

    function handleDrop(event) {
        event.preventDefault()
        setDragging(false)
        if (!reading) {
            const file = event.dataTransfer.files?.[0]
            if (file) onFile(file)
        }
    }

    return (
        <div className="space-y-4">
            <p className="text-sm text-neutral-600 dark:text-neutral-300">Unggah nota untuk membaca data pengeluaran.</p>

            <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
                <div className="space-y-4">
                    <div
                        onDragOver={(e) => {
                            e.preventDefault()
                            setDragging(true)
                        }}
                        onDragLeave={() => setDragging(false)}
                        onDrop={handleDrop}
                        className={`rounded-2xl border-2 border-dashed p-10 text-center transition ${dragging ? 'border-pumpkin bg-pumpkin/10' : 'border-pumpkin/50 bg-white dark:bg-charcoal-card'
                            }`}
                    >
                        {receipt ? (
                            <div className="relative mx-auto mb-4 w-fit">
                                {receipt.preview ? (
                                    <img src={receipt.preview} alt="Foto nota" className="max-h-72 rounded-lg object-contain" />
                                ) : (
                                    <div className="grid h-40 w-40 place-items-center rounded-lg bg-neutral-100 dark:bg-white/5">
                                        <FileText className="h-10 w-10 text-neutral-400" aria-hidden />
                                    </div>
                                )}
                                {reading && (
                                    <div className="absolute inset-0 grid place-items-center rounded-lg bg-charcoal/70 text-white">
                                        <div className="flex flex-col items-center gap-2">
                                            <Spinner className="h-8 w-8" />
                                            <p className="text-sm font-medium">Sedang membaca nota...</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <>
                                <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full bg-pumpkin/10 text-pumpkin">
                                    <FileText className="h-6 w-6" aria-hidden />
                                </div>
                                <p className="font-semibold">Tarik nota ke sini atau pilih dari perangkat</p>
                            </>
                        )}

                        <input ref={fileInput} type="file" accept="image/jpeg,image/png" className="hidden" onChange={handleInput} />
                        <div className="mt-4 flex justify-center">
                            <Button variant="outline" disabled={reading} onClick={() => fileInput.current.click()}>
                                <Upload className="h-4 w-4" aria-hidden />
                                {receipt ? 'Ganti Berkas' : 'Pilih Berkas'}
                            </Button>
                        </div>

                        {fileError ? (
                            <p role="alert" className="mt-3 text-xs text-danger">{fileError}</p>
                        ) : (
                            <div className="mt-3 space-y-0.5 text-xs text-neutral-500 dark:text-neutral-400">
                                <p>JPG / PNG · maks. 10 MB</p>
                                <p>Pastikan nota utuh dan teks terlihat jelas.</p>
                            </div>
                        )}
                    </div>

                    {status === 'done' && <Notice tone="success" title="Nota berhasil dibaca" />}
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

                    <Button
                        variant={status === 'done' ? 'primary' : 'secondary'}
                        className="w-full"
                        disabled={status !== 'done'}
                        onClick={onReview}
                    >
                        Tinjau Hasil → Input Manual
                    </Button>
                </div>

                <Card>
                    <div className="mb-4 flex items-center gap-3 border-b border-black/5 pb-4 dark:border-white/10">
                        <span className="grid h-8 w-8 place-items-center rounded-full border-2 border-pumpkin text-pumpkin">
                            <Info className="h-4 w-4" aria-hidden />
                        </span>
                        <p className="font-semibold">Langkah Pemindaian</p>
                    </div>
                    <ol className="space-y-4">
                        {STEPS.map((step, index) => (
                            <li key={step.title} className="flex gap-3">
                                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-pumpkin text-xs font-bold text-white">
                                    {index + 1}
                                </span>
                                <div>
                                    <p className="text-sm font-semibold">{step.title}</p>
                                    <p className="text-xs text-neutral-500 dark:text-neutral-400">{step.text}</p>
                                </div>
                            </li>
                        ))}
                    </ol>
                </Card>
            </div>
        </div>
    )
}