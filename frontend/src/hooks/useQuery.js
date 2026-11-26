import { useCallback, useEffect, useRef, useState } from 'react'

// Mengambil data. `key` berubah -> data diambil ulang. `reload()` -> ambil ulang manual.
export function useQuery(key, fetcher) {
    const fetcherRef = useRef(fetcher)
    const [reloadCount, setReloadCount] = useState(0)
    const [result, setResult] = useState({ id: null, data: null, error: null })
    const requestId = `${key}#${reloadCount}`

    useEffect(() => {
        fetcherRef.current = fetcher
    })

    useEffect(() => {
        let active = true
        fetcherRef
            .current()
            .then((data) => {
                if (active) setResult({ id: requestId, data, error: null })
            })
            .catch((error) => {
                if (active) setResult({ id: requestId, data: null, error })
            })
        return () => {
            active = false
        }
    }, [requestId])

    const reload = useCallback(() => setReloadCount((count) => count + 1), [])

    return { data: result.data, error: result.error, loading: result.id !== requestId, reload }
}