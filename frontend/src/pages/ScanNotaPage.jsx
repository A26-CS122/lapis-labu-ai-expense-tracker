import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import ScanDesktop from '../components/scan/ScanDesktop'
import ScanMobile from '../components/scan/ScanMobile'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { scanService } from '../services/scanService'
import { createReceiptPreview } from '../lib/image'
import { todayISO } from '../lib/format'
import { validateImageFile } from '../lib/validators'

const EMPTY_STRINGS = new Set(['', '-', 'tidak terbaca', 'unknown', 'null', 'undefined', 'n/a'])

function hasMeaningfulText(val) {
  if (typeof val !== 'string') return false
  return !EMPTY_STRINGS.has(val.trim().toLowerCase())
}

function computeDetectedAiFields(scanData) {
  if (!scanData || typeof scanData !== 'object') return []
  const detected = []

  if (hasMeaningfulText(scanData.date)) detected.push('date')
  if (hasMeaningfulText(scanData.merchant)) detected.push('merchant')
  if (Array.isArray(scanData.items) && scanData.items.length > 0) detected.push('items')

  const totalNum = Number(scanData.total ?? scanData.amount ?? 0)
  if (
    (Array.isArray(scanData.items) && scanData.items.length > 0) ||
    (Number.isFinite(totalNum) && totalNum > 0)
  ) {
    detected.push('total')
  }

  return detected
}

function extractScanErrorMessage(err) {
  const data = err?.response?.data
  if (Array.isArray(data?.errors) && data.errors.length > 0) {
    const joined = data.errors.map((e) => e?.message).filter(Boolean).join(', ')
    if (joined) return joined
  }
  if (typeof data?.hasil_ai?.message === 'string' && data.hasil_ai.message.trim()) {
    return data.hasil_ai.message.trim()
  }
  if (typeof data?.message === 'string' && data.message.trim()) {
    return data.message.trim()
  }
  return err?.message || ''
}

export default function ScanNotaPage() {
  const navigate = useNavigate()
  const isMobile = useMediaQuery('(max-width: 1366px)')
  const [status, setStatus] = useState('idle') // idle | reading | done | error
  const [errorMessage, setErrorMessage] = useState('')
  const [fileError, setFileError] = useState('')
  const [receipt, setReceipt] = useState(null)
  const [result, setResult] = useState(null)
  const [scanDurationMs, setScanDurationMs] = useState(null)
  const [reviewing, setReviewing] = useState(false)
  const blobUrlRef = useRef('')

  function revokeCurrentBlob() {
    if (blobUrlRef.current) {
      URL.revokeObjectURL(blobUrlRef.current)
      blobUrlRef.current = ''
    }
  }

  useEffect(() => {
    return () => revokeCurrentBlob()
  }, [])

  async function handleFile(file) {
    const message = validateImageFile(file)
    if (message) {
      setFileError(message)
      return
    }
    revokeCurrentBlob()
    setFileError('')
    setErrorMessage('')
    setResult(null)
    setScanDurationMs(null)
    setReviewing(false)
    setStatus('reading')

    const preview = await createReceiptPreview(file)
    if (typeof preview === 'string' && preview.startsWith('blob:')) {
      blobUrlRef.current = preview
    }

    setReceipt({ name: file.name, size: file.size, preview, date: todayISO() })

    const startedAt = performance.now()
    try {
      const scanRes = await scanService.scan(file)
      setScanDurationMs(Math.round(performance.now() - startedAt))
      setResult(scanRes)
      setStatus('done')
    } catch (err) {
      setScanDurationMs(Math.round(performance.now() - startedAt))
      setErrorMessage(extractScanErrorMessage(err))
      setStatus('error')
    }
  }

  function reset() {
    revokeCurrentBlob()
    setStatus('idle')
    setErrorMessage('')
    setFileError('')
    setReceipt(null)
    setResult(null)
    setScanDurationMs(null)
    setReviewing(false)
  }

  const aiStatus = result?.aiStatus
  const aiFailed = aiStatus === 'failed' || aiStatus === 'timeout'

  function review() {
    if (reviewing) return
    setReviewing(true)

    const aiFields = aiFailed ? [] : computeDetectedAiFields(result)
    const serverReceipt = result?.receipt
      ? {
        ...result.receipt,
        preview: receipt?.preview ?? null,
        date: receipt?.date ?? todayISO(),
      }
      : receipt

    navigate('/manual', {
      state: {
        scan: {
          data: result,
          receipt: serverReceipt,
          lampiran: result?.lampiran ?? result?.receipt?.name ?? null,
          aiFields,
          durationMs: scanDurationMs,
        },
      },
    })
  }

  const props = {
    status,
    errorMessage,
    fileError,
    receipt,
    onFile: handleFile,
    onReset: reset,
    onReview: review,
    aiFailed,
    aiMessage: result?.aiMessage ?? '',
  }

  return (
    <div className="min-w-0">
      <style>{`
        @keyframes fadeSlideUp {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
      <div
        key={`${isMobile ? 'm' : 'd'}-${status}`}
        className="animate-[fadeSlideUp_0.3s_ease-out_both]"
      >
        {isMobile ? <ScanMobile {...props} /> : <ScanDesktop {...props} />}
      </div>
    </div>
  )
}