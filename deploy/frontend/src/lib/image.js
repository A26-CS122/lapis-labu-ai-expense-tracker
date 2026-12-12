export function createReceiptPreview(file, maxSize = 640) {
    return new Promise((resolve) => {
        const url = URL.createObjectURL(file)
        const image = new Image()
        image.onload = () => {
            const scale = Math.min(1, maxSize / Math.max(image.width, image.height))
            const canvas = document.createElement('canvas')
            canvas.width = Math.round(image.width * scale)
            canvas.height = Math.round(image.height * scale)
            canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height)
            URL.revokeObjectURL(url)
            resolve(canvas.toDataURL('image/jpeg', 0.7))
        }
        image.onerror = () => {
            URL.revokeObjectURL(url)
            resolve('')
        }
        image.src = url
    })
}