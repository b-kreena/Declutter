import { useRef, useEffect, useCallback } from 'react'

export default function DetectionCanvas({ imageUrl, detections, visibleCategories, selectedId, onSelect }) {
  const canvasRef = useRef(null)
  const containerRef = useRef(null)
  const imageRef = useRef(null)

  const draw = useCallback(() => {
    const canvas = canvasRef.current
    const img = imageRef.current
    if (!canvas || !img || !img.complete) return

    const ctx = canvas.getContext('2d')
    const container = containerRef.current
    if (!container) return

    const containerW = container.clientWidth
    const containerH = container.clientHeight
    const imgRatio = img.naturalWidth / img.naturalHeight
    const containerRatio = containerW / containerH

    let drawW, drawH, offsetX, offsetY
    if (imgRatio > containerRatio) {
      drawW = containerW
      drawH = containerW / imgRatio
      offsetX = 0
      offsetY = (containerH - drawH) / 2
    } else {
      drawH = containerH
      drawW = containerH * imgRatio
      offsetX = (containerW - drawW) / 2
      offsetY = 0
    }

    canvas.width = containerW
    canvas.height = containerH
    ctx.clearRect(0, 0, containerW, containerH)

    ctx.drawImage(img, offsetX, offsetY, drawW, drawH)

    const scaleX = drawW / img.naturalWidth
    const scaleY = drawH / img.naturalHeight

    const filtered = detections.filter((d) => visibleCategories.has(d.category))

    for (const det of filtered) {
      const { x1, y1, x2, y2 } = det.bbox
      const sx = offsetX + x1 * scaleX
      const sy = offsetY + y1 * scaleY
      const sw = (x2 - x1) * scaleX
      const sh = (y2 - y1) * scaleY
      const isSelected = det.id === selectedId
      const color = det.color

      // Dim overlay outside selected box
      if (isSelected && filtered.length > 1) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.45)'
        ctx.fillRect(0, 0, containerW, containerH)
        ctx.clearRect(sx, sy, sw, sh)
        ctx.drawImage(img, x1, y1, x2 - x1, y2 - y1, sx, sy, sw, sh)
      }

      // Box
      ctx.strokeStyle = color
      ctx.lineWidth = isSelected ? 3 : 2
      ctx.shadowColor = color
      ctx.shadowBlur = isSelected ? 16 : 8
      ctx.strokeRect(sx, sy, sw, sh)
      ctx.shadowBlur = 0

      // Label background
      const label = `${det.label} ${Math.round(det.confidence * 100)}%`
      ctx.font = '500 12px Inter, sans-serif'
      const textW = ctx.measureText(label).width + 16
      const labelH = 24
      const labelY = sy - labelH - 4 < 0 ? sy + 4 : sy - labelH - 4

      ctx.fillStyle = isSelected ? color : `${color}CC`
      roundRect(ctx, sx, labelY, textW, labelH, 6)
      ctx.fill()

      ctx.fillStyle = '#fff'
      ctx.fillText(label, sx + 8, labelY + 16)

      // Corner accents for selected
      if (isSelected) {
        const cornerLen = 12
        ctx.strokeStyle = '#fff'
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.moveTo(sx, sy + cornerLen); ctx.lineTo(sx, sy); ctx.lineTo(sx + cornerLen, sy)
        ctx.moveTo(sx + sw - cornerLen, sy); ctx.lineTo(sx + sw, sy); ctx.lineTo(sx + sw, sy + cornerLen)
        ctx.moveTo(sx, sy + sh - cornerLen); ctx.lineTo(sx, sy + sh); ctx.lineTo(sx + cornerLen, sy + sh)
        ctx.moveTo(sx + sw - cornerLen, sy + sh); ctx.lineTo(sx + sw, sy + sh); ctx.lineTo(sx + sw, sy + sh - cornerLen)
        ctx.stroke()
      }
    }
  }, [detections, visibleCategories, selectedId, imageUrl])

  useEffect(() => {
    const img = new Image()
    img.onload = () => {
      imageRef.current = img
      draw()
    }
    img.src = imageUrl
  }, [imageUrl, draw])

  useEffect(() => {
    draw()
    const ro = new ResizeObserver(draw)
    if (containerRef.current) ro.observe(containerRef.current)
    return () => ro.disconnect()
  }, [draw])

  const handleClick = (e) => {
    const canvas = canvasRef.current
    const img = imageRef.current
    const container = containerRef.current
    if (!canvas || !img || !container) return

    const rect = canvas.getBoundingClientRect()
    const clickX = e.clientX - rect.left
    const clickY = e.clientY - rect.top

    const containerW = container.clientWidth
    const containerH = container.clientHeight
    const imgRatio = img.naturalWidth / img.naturalHeight
    const containerRatio = containerW / containerH

    let drawW, drawH, offsetX, offsetY
    if (imgRatio > containerRatio) {
      drawW = containerW
      drawH = containerW / imgRatio
      offsetX = 0
      offsetY = (containerH - drawH) / 2
    } else {
      drawH = containerH
      drawW = containerH * imgRatio
      offsetX = (containerW - drawW) / 2
      offsetY = 0
    }

    const scaleX = drawW / img.naturalWidth
    const scaleY = drawH / img.naturalHeight

    const filtered = detections.filter((d) => visibleCategories.has(d.category))
    for (let i = filtered.length - 1; i >= 0; i--) {
      const det = filtered[i]
      const { x1, y1, x2, y2 } = det.bbox
      const sx = offsetX + x1 * scaleX
      const sy = offsetY + y1 * scaleY
      const sw = (x2 - x1) * scaleX
      const sh = (y2 - y1) * scaleY

      if (clickX >= sx && clickX <= sx + sw && clickY >= sy && clickY <= sy + sh) {
        onSelect(det.id === selectedId ? null : det.id)
        return
      }
    }
    onSelect(null)
  }

  return (
    <div ref={containerRef} className="canvas-container" onClick={handleClick}>
      <canvas ref={canvasRef} className="detection-canvas" />
    </div>
  )
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + w - r, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + r)
  ctx.lineTo(x + w, y + h - r)
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  ctx.lineTo(x + r, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - r)
  ctx.lineTo(x, y + r)
  ctx.quadraticCurveTo(x, y, x + r, y)
  ctx.closePath()
}
