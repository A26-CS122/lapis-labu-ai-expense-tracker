import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowRight, Camera, Image as ImageIcon, Pencil, RefreshCw, Zap } from 'lucide-react'
import Button, { LinkButton } from '../ui/Button'
import { Card } from '../ui/Card'
import { Notice } from '../ui/Feedback'
import Spinner from '../ui/Spinner'
import { useToast } from '../../context/ToastContext'
import { useCamera } from '../../hooks/useCamera'

const STEPS = ['Ambil atau unggah foto nota', 'Tinjau hasil dan koreksi isian', 'Simpan sebagai pengeluaran']

const PILL = 'absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-1 text-[10px] font-bold tracking-wider'
const CORNERS = [
    'left-6 top-6 border-l-4 border-t-4 rounded-tl-lg',
    'right-6 top-6 border-r-4 border-t-4 rounded-tr-lg',
    'left-6 bottom-6 border-l-4 border-b-4 rounded-bl-lg',
    'right-6 bottom-6 border-r-4 border-b-4 rounded-br-lg',
]

function CameraSection({
    phase,
    errorMessage = '',
    receipt,
    fileError,
    onFile,
    onRetake,
    aiFailed = false,
    aiMessage = '',
}) {
    const toast = useToast()
    const camera = useCamera(phase === 'idle')
    const galleryInput = useRef(null)
    const nativeCamera = useRef(null)
    const busy = phase === 'reading'
    const isErrorState = phase === 'error' || (phase === 'done' && aiFailed)
    const isSuccessDone = phase === 'done' && !aiFailed
    const unavailable = camera.status === 'denied' || camera.status === 'unsupported'
    const isCameraReady = camera.status === 'ready'
    const isCameraStarting = camera.status === 'starting'
    const isTorchOn = Boolean(camera.torchOn)
    const { attachVideo, capture, toggleTorch } = camera

    const handleVideoRef = useCallback(
        (node) => {
            attachVideo?.(node)
        },
        [attachVideo],
    )

    async function handleShoot() {
        if (phase !== 'idle') {
            onRetake()
            return
        }
        if (isCameraReady) {
            const file = await capture()
            if (file) onFile(file)
            return
        }
        nativeCamera.current?.click() // cadangan: kamera bawaan perangkat
    }

    async function handleTorch() {
        const ok = await toggleTorch()
        if (!ok) toast.info('Lampu tidak didukung di perangkat ini')
    }

    function handleInput(event) {
        const file = event.target.files?.[0]
        event.target.value = ''
        if (file) onFile(file)
    }

    const caption = {
        idle: unavailable
            ? 'Kamera tidak dapat diakses. Gunakan Ambil Foto atau Galeri.'
            : 'Pastikan teks terlihat jelas',
        reading: 'Sedang mengekstrak teks & item nota (OCR)...',
        done: aiFailed
            ? aiMessage?.trim() || 'Nota gagal dibaca otomatis. Ambil ulang atau isi manual.'
            : 'Hasil OCR siap ditinjau pada form Input Manual',
        error: errorMessage?.trim() || 'Teks nota tidak terbaca jelas. Coba foto ulang atau isi manual.',
    }[phase]

    return (
        <div className="space-y-3">
            <div className="relative aspect-4/3 overflow-hidden rounded-2xl bg-charcoal text-white shadow-lg">
                <video
                    ref={handleVideoRef}
                    playsInline
                    muted
                    autoPlay
                    className={`absolute inset-0 h-full w-full object-cover ${phase === 'idle' && isCameraReady ? '' : 'hidden'
                        }`}
                />

                {phase !== 'idle' && receipt?.preview && (
                    <img
                        src={receipt.preview}
                        alt="Foto nota"
                        className={`absolute inset-0 h-full w-full object-cover ${phase === 'reading' ? 'opacity-50' : isSuccessDone ? 'opacity-30' : 'opacity-45'
                            }`}
                    />
                )}

                {phase === 'idle' && !isCameraReady && (
                    <div className="absolute inset-0 grid place-items-center">
                        <div className="h-28 w-24 rounded-md bg-white/10 p-3 ring-1 ring-white/10">
                            <p className="text-center text-[10px] font-bold text-white/60">NOTA</p>
                            <div className="mt-2 space-y-1.5">
                                {[0, 1, 2, 3].map((line) => (
                                    <div key={line} className="h-0.5 rounded bg-white/25" />
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {CORNERS.map((position) => (
                    <span
                        key={position}
                        className={`absolute h-8 w-8 ${position} ${isErrorState ? 'border-danger' : 'border-pumpkin'}`}
                        aria-hidden
                    />
                ))}

                {phase === 'idle' && (
                    <span className={PILL}>
                        <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
                        KAMERA
                    </span>
                )}
                {phase === 'reading' && (
                    <span className={`${PILL} text-pumpkin`}>
                        <span className="h-1.5 w-1.5 rounded-full bg-pumpkin" />
                        MEMPROSES OCR
                    </span>
                )}
                {isSuccessDone && (
                    <>
                        <span className={`${PILL} text-leaf`}>✓ NOTA TERDETEKSI</span>
                        <span className="absolute right-3 top-3 rounded-full bg-black/55 px-2.5 py-1 text-[10px] font-semibold">
                            100% Selesai
                        </span>
                    </>
                )}
                {isErrorState && (
                    <>
                        <span className={`${PILL} text-red-300`}>
                            <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
                            GAGAL MEMBACA
                        </span>
                        <span className="absolute right-3 top-3 rounded bg-danger px-2 py-0.5 text-[10px] font-bold">
                            {aiFailed ? 'Bukan Nota / Buram' : 'Kurang Jelas'}
                        </span>
                    </>
                )}

                {busy && (
                    <div className="absolute inset-0 grid place-items-center bg-black/35 px-4">
                        <div className="flex flex-col items-center gap-2 text-center text-pumpkin">
                            <Spinner className="h-8 w-8" />
                            <p className="text-sm font-semibold text-white">Memproses OCR nota...</p>
                            <p className="text-[11px] text-white/80">Mohon tunggu, jangan tutup halaman</p>
                        </div>
                    </div>
                )}

                <p className="absolute inset-x-0 bottom-3 px-4 text-center text-xs text-white/90">{caption}</p>
            </div>

            <input ref={galleryInput} type="file" accept="image/jpeg,image/png" className="hidden" onChange={handleInput} />
            <input ref={nativeCamera} type="file" accept="image/jpeg,image/png" capture="environment" className="hidden" onChange={handleInput} />

            <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] gap-2">
                <Button
                    variant="secondary"
                    className={`gap-1.5 whitespace-nowrap px-2.5 text-xs sm:px-3 sm:text-sm ${isTorchOn ? 'text-pumpkin ring-pumpkin' : ''}`}
                    disabled={busy || phase !== 'idle'}
                    onClick={handleTorch}
                >
                    <Zap className="h-4 w-4 shrink-0 text-pumpkin" aria-hidden />
                    <span>Lampu</span>
                </Button>
                <Button
                    className="w-full gap-1.5 whitespace-nowrap px-2.5 text-xs sm:px-4 sm:text-sm"
                    disabled={busy || (phase === 'idle' && isCameraStarting)}
                    onClick={handleShoot}
                >
                    {phase === 'idle' ? (
                        <Camera className="h-4 w-4 shrink-0" aria-hidden />
                    ) : (
                        <RefreshCw className="h-4 w-4 shrink-0" aria-hidden />
                    )}
                    <span>{phase === 'idle' ? 'Ambil Foto' : 'Ambil Ulang'}</span>
                </Button>
                <Button
                    variant="secondary"
                    className="gap-1.5 whitespace-nowrap px-2.5 text-xs sm:px-3 sm:text-sm"
                    disabled={busy}
                    onClick={() => galleryInput.current?.click()}
                >
                    <ImageIcon className="h-4 w-4 shrink-0" aria-hidden />
                    <span>Galeri</span>
                </Button>
            </div>

            {fileError ? (
                <p role="alert" className="text-center text-xs text-danger">{fileError}</p>
            ) : (
                <p className="text-center text-xs text-neutral-500 dark:text-neutral-400">
                    {busy ? 'Sedang membaca teks pada nota...' : 'JPG / PNG · maks. 10 MB'}
                </p>
            )}
        </div>
    )
}

export default function ScanMobile({
    status,
    errorMessage = '',
    fileError,
    receipt,
    onFile,
    onReset,
    onReview,
    aiFailed = false,
    aiMessage = '',
}) {
    const toast = useToast()
    const prevStatusRef = useRef(status)
    const [session, setSession] = useState(0)
    const readableError =
        errorMessage?.trim() || 'Pastikan pencahayaan cukup dan teks tidak terpotong, atau lanjutkan dengan Isi Manual.'
    const readableAiError =
        aiMessage?.trim() || 'Layanan AI tidak merespons. Lanjutkan lewat Tinjau Hasil lalu isi manual.'

    useEffect(() => {
        const prevStatus = prevStatusRef.current
        prevStatusRef.current = status

        if (status === prevStatus) return
        if (status === 'done') {
            if (aiFailed) {
                toast.error(readableAiError)
            } else {
                toast.success('OCR selesai, silakan tinjau hasil nota')
            }
        } else if (status === 'error') {
            toast.error(errorMessage?.trim() || 'Proses OCR gagal. Coba foto ulang atau isi manual.')
        }
    }, [status, errorMessage, aiFailed, readableAiError, toast])

    function retake() {
        onReset()
        setSession((current) => current + 1)
    }

    return (
        <div className="space-y-4">
            <p className="text-sm text-neutral-600 dark:text-neutral-300">Posisikan nota di dalam bingkai.</p>

            {status === 'reading' && (
                <Notice tone="info" title="Sedang memproses OCR nota...">
                    Sistem sedang membaca tanggal, pemasok, dan daftar barang dari foto nota.
                </Notice>
            )}
            {status === 'done' && (aiFailed ? (
                <Notice tone="error" title="Nota tersimpan, tapi gagal dibaca otomatis">
                    {readableAiError}
                </Notice>
            ) : (
                <Notice tone="success" title="Nota berhasil dibaca">
                    Klik Tinjau Hasil untuk memeriksa dan mengoreksi isian sebelum disimpan.
                </Notice>
            ))}
            {status === 'error' && (
                <Notice tone="error" title="Nota gagal dibaca oleh OCR">
                    {readableError}
                </Notice>
            )}

            <CameraSection
                key={session}
                phase={status}
                errorMessage={errorMessage}
                receipt={receipt}
                fileError={fileError}
                onFile={onFile}
                onRetake={retake}
                aiFailed={aiFailed}
                aiMessage={aiMessage}
            />

            <Card className="p-4">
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
            </Card>

            <div className="space-y-1.5 text-center">
                {status === 'error' ? (
                    <>
                        <LinkButton to="/manual" variant="outline" className="w-full">
                            <Pencil className="h-4 w-4" aria-hidden />
                            Isi Manual
                        </LinkButton>
                        <p className="text-xs text-neutral-500 dark:text-neutral-400">
                            Lanjutkan pencatatan dengan memasukkan data secara manual.
                        </p>
                    </>
                ) : (
                    <>
                        <Button
                            variant={status === 'done' && !aiFailed ? 'primary' : 'secondary'}
                            className="w-full"
                            disabled={status !== 'done'}
                            onClick={onReview}
                        >
                            Tinjau Hasil <ArrowRight className="h-4 w-4" aria-hidden /> Input Manual
                        </Button>
                        <p className="text-xs text-neutral-500 dark:text-neutral-400">
                            {status === 'done'
                                ? aiFailed
                                    ? 'AI gagal membaca, Anda tetap bisa mengisi data secara manual di Input Manual'
                                    : 'Periksa dan koreksi jika ada yang salah'
                                : 'Aktif setelah nota dibaca'}
                        </p>
                    </>
                )}
            </div>
        </div>
    )
}