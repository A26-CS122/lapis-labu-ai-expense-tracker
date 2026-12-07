import { useState } from 'react'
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
  if ((Array.isArray(scanData.items) && scanData.items.length > 0) || (Number.isFinite(totalNum) && totalNum > 0)) {
    detected.push('total')
  }

  return detected
}

export default function ScanNotaPage() {
  const navigate = useNavigate()
  const isMobile = useMediaQuery('(max-width: 1366px)')
  const [status, setStatus] = useState('idle') // idle | reading | done | error
  const [fileError, setFileError] = useState('')
  const [receipt, setReceipt] = useState(null)
  const [result, setResult] = useState(null)

  async function handleFile(file) {
    const message = validateImageFile(file)
    if (message) {
      setFileError(message)
      return
    }
    setFileError('')
    setResult(null)
    setStatus('reading')
    const preview = await createReceiptPreview(file)
    setReceipt({ name: file.name, size: file.size, preview, date: todayISO() })
    try {
      setResult(await scanService.scan(file))
      setStatus('done')
    } catch {
      setStatus('error')
    }
  }

  function reset() {
    setStatus('idle')
    setFileError('')
    setReceipt(null)
    setResult(null)
  }

  function review() {
    const aiFields = computeDetectedAiFields(result)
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
        },
      },
    })
  }

  const props = { status, fileError, receipt, onFile: handleFile, onReset: reset, onReview: review }
  return isMobile ? <ScanMobile {...props} /> : <ScanDesktop {...props} />
}