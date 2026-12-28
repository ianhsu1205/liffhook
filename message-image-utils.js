async function prepareLineImagePreview(file) {
  if (!file || !["image/jpeg", "image/png"].includes(file.type)) {
    throw new Error("只支援 JPEG 或 PNG 圖片。")
  }
  if (file.size === 0 || file.size > 10 * 1024 * 1024) {
    throw new Error("原始圖片不可超過 10 MB。")
  }

  const objectUrl = URL.createObjectURL(file)
  try {
    const image = await new Promise((resolve, reject) => {
      const element = new Image()
      element.onload = () => resolve(element)
      element.onerror = () => reject(new Error("無法讀取圖片。"))
      element.src = objectUrl
    })
    const scale = Math.min(1, 240 / Math.max(image.naturalWidth, image.naturalHeight))
    const canvas = document.createElement("canvas")
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))
    const context = canvas.getContext("2d")
    if (!context) throw new Error("無法產生 LINE 預覽圖片。")
    context.fillStyle = "#fff"
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.drawImage(image, 0, 0, canvas.width, canvas.height)
    const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/jpeg", 0.85))
    if (!blob || blob.size > 1024 * 1024) {
      throw new Error("無法產生 LINE 預覽圖片。")
    }
    return new File([blob], "preview.jpg", { type: "image/jpeg" })
  } finally {
    URL.revokeObjectURL(objectUrl)
  }
}
