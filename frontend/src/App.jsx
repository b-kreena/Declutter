import { useState, useCallback, useRef } from 'react'
import DetectionCanvas from './components/DetectionCanvas'
import SidePanel from './components/SidePanel'
import WebcamCapture from './components/WebcamCapture'
import './App.css'

export default function App() {
  const [imageUrl, setImageUrl] = useState(null)
  const [detections, setDetections] = useState([])
  const [categories, setCategories] = useState([])
  const [visibleCategories, setVisibleCategories] = useState(new Set())
  const [selectedId, setSelectedId] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [panelOpen, setPanelOpen] = useState(false)
  const [showWebcam, setShowWebcam] = useState(false)
  const [totalCount, setTotalCount] = useState(0)
  const fileInputRef = useRef(null)

  const processImage = useCallback(async (file) => {
    setLoading(true)
    setError(null)
    setSelectedId(null)
    setSearchQuery('')

    const url = URL.createObjectURL(file)
    setImageUrl(url)

    const formData = new FormData()
    formData.append('file', file)

    try {
      const res = await fetch('/api/detect', { method: 'POST', body: formData })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.detail || 'Detection failed')
      }
      const data = await res.json()
      setDetections(data.detections)
      setCategories(data.categories)
      setTotalCount(data.total_count)
      const allCats = new Set(data.categories.map((c) => c.name))
      setVisibleCategories(allCats)
      setPanelOpen(true)
    } catch (err) {
      setError(err.message)
      setDetections([])
      setCategories([])
    } finally {
      setLoading(false)
    }
  }, [])

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0]
    if (file) processImage(file)
    e.target.value = ''
  }

  const handleDrop = (e) => {
    e.preventDefault()
    const file = e.dataTransfer.files?.[0]
    if (file?.type.startsWith('image/')) processImage(file)
  }

  const handleWebcamCapture = (blob) => {
    const file = new File([blob], 'webcam-capture.jpg', { type: 'image/jpeg' })
    processImage(file)
  }

  const toggleCategory = (name) => {
    setVisibleCategories((prev) => {
      const next = new Set(prev)
      if (next.has(name)) next.delete(name)
      else next.add(name)
      return next
    })
    setSelectedId(null)
  }

  const toggleAll = (show) => {
    if (show) {
      setVisibleCategories(new Set(categories.map((c) => c.name)))
    } else {
      setVisibleCategories(new Set())
    }
    setSelectedId(null)
  }

  const reset = () => {
    if (imageUrl) URL.revokeObjectURL(imageUrl)
    setImageUrl(null)
    setDetections([])
    setCategories([])
    setVisibleCategories(new Set())
    setSelectedId(null)
    setSearchQuery('')
    setError(null)
    setPanelOpen(false)
    setTotalCount(0)
  }

  return (
    <div className="app">
      <div className="app-background" />

      <header className="app-header glass">
        <div className="header-brand">
          <div className="brand-icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <rect x="3" y="3" width="7" height="7" rx="1.5" />
              <rect x="14" y="3" width="7" height="7" rx="1.5" />
              <rect x="3" y="14" width="7" height="7" rx="1.5" />
              <rect x="14" y="14" width="7" height="7" rx="1.5" opacity="0.4" />
            </svg>
          </div>
          <div>
            <h1>Declutter</h1>
            <span className="brand-tagline">Find what you need</span>
          </div>
        </div>

        <div className="header-actions">
          {imageUrl && (
            <>
              <button className="btn" onClick={() => setPanelOpen(!panelOpen)}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M4 6h16M4 12h16M4 18h7" />
                </svg>
                Items ({totalCount})
              </button>
              <button className="btn" onClick={reset}>New Scan</button>
            </>
          )}
        </div>
      </header>

      <main className="app-main">
        {!imageUrl ? (
          <div
            className="upload-zone glass-strong"
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
          >
            <div className="upload-content">
              <div className="upload-icon">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2">
                  <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12" />
                </svg>
              </div>
              <h2>Scan your space</h2>
              <p>Upload a photo or use your webcam to detect and categorize items in a cluttered area.</p>

              <div className="upload-buttons">
                <button className="btn btn-primary" onClick={() => fileInputRef.current?.click()}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="3" width="18" height="18" rx="2" />
                    <circle cx="8.5" cy="8.5" r="1.5" />
                    <path d="M21 15l-5-5L5 21" />
                  </svg>
                  Upload Image
                </button>
                <button className="btn" onClick={() => setShowWebcam(true)}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M23 7l-7 5 7 5V7zM14 5H3a2 2 0 00-2 2v10a2 2 0 002 2h11a2 2 0 002-2V7a2 2 0 00-2-2z" />
                  </svg>
                  Use Webcam
                </button>
              </div>

              <p className="upload-hint">or drag and drop an image here</p>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              hidden
              onChange={handleFileSelect}
            />
          </div>
        ) : (
          <div className="canvas-area">
            {loading && (
              <div className="loading-overlay glass-strong">
                <div className="spinner" />
                <p>Scanning for items…</p>
              </div>
            )}
            {error && (
              <div className="error-banner glass">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" /><path d="M12 8v4M12 16h.01" />
                </svg>
                {error}
              </div>
            )}
            <DetectionCanvas
              imageUrl={imageUrl}
              detections={detections}
              visibleCategories={visibleCategories}
              selectedId={selectedId}
              onSelect={setSelectedId}
            />
          </div>
        )}
      </main>

      <SidePanel
        categories={categories}
        detections={detections}
        visibleCategories={visibleCategories}
        onToggleCategory={toggleCategory}
        onToggleAll={toggleAll}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedId={selectedId}
        onSelectItem={setSelectedId}
        totalCount={totalCount}
        isOpen={panelOpen}
        onClose={() => setPanelOpen(false)}
      />

      {showWebcam && (
        <WebcamCapture
          onCapture={handleWebcamCapture}
          onClose={() => setShowWebcam(false)}
        />
      )}
    </div>
  )
}
