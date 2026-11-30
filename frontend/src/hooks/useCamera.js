import { useCallback, useEffect, useRef, useState } from 'react'

const SUPPORTED = typeof navigator !== 'undefined' && Boolean(navigator.mediaDevices?.getUserMedia)

function showStream(node, stream) {
    if (!node || !stream) return
    node.srcObject = stream
    node.play().catch(() => { })
}

// Menyalakan kamera belakang selama `enabled` = true, dan mematikannya saat false / ditinggalkan
export function useCamera(enabled) {
    const nodeRef = useRef(null)
    const streamRef = useRef(null)
    const trackRef = useRef(null)
    const [status, setStatus] = useState(SUPPORTED ? 'starting' : 'unsupported') // starting | ready | denied | unsupported
    const [torchSupported, setTorchSupported] = useState(false)
    const [torchOn, setTorchOn] = useState(false)

    // Dipasang ke <video ref={camera.attachVideo}>
    const attachVideo = useCallback((node) => {
        nodeRef.current = node
        showStream(node, streamRef.current)
    }, [])

    useEffect(() => {
        if (!enabled || !SUPPORTED) return undefined
        let cancelled = false

        navigator.mediaDevices
            .getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false })
            .then((mediaStream) => {
                if (cancelled) {
                    mediaStream.getTracks().forEach((track) => track.stop())
                    return
                }
                const track = mediaStream.getVideoTracks()[0]
                streamRef.current = mediaStream
                trackRef.current = track
                showStream(nodeRef.current, mediaStream)
                setTorchSupported(Boolean(track.getCapabilities?.().torch))
                setStatus('ready')
            })
            .catch(() => {
                if (!cancelled) setStatus('denied')
            })

        return () => {
            cancelled = true
            if (streamRef.current) streamRef.current.getTracks().forEach((track) => track.stop())
            streamRef.current = null
            trackRef.current = null
        }
    }, [enabled])

    const toggleTorch = useCallback(async () => {
        const track = trackRef.current
        if (!track || !torchSupported) return false
        try {
            await track.applyConstraints({ advanced: [{ torch: !torchOn }] })
            setTorchOn((current) => !current)
            return true
        } catch {
            return false
        }
    }, [torchOn, torchSupported])

    // Mengambil gambar dari tampilan kamera menjadi File JPG
    const capture = useCallback(
        () =>
            new Promise((resolve) => {
                const video = nodeRef.current
                if (!video || !video.videoWidth) {
                    resolve(null)
                    return
                }
                const scale = Math.min(1, 1600 / Math.max(video.videoWidth, video.videoHeight))
                const canvas = document.createElement('canvas')
                canvas.width = Math.round(video.videoWidth * scale)
                canvas.height = Math.round(video.videoHeight * scale)
                canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height)
                canvas.toBlob(
                    (blob) =>
                        resolve(blob ? new File([blob], `nota-${Date.now()}.jpg`, { type: 'image/jpeg' }) : null),
                    'image/jpeg',
                    0.9,
                )
            }),
        [],
    )

    return { attachVideo, status, torchSupported, torchOn, toggleTorch, capture }
}