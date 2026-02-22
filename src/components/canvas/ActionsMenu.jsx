import { useState, useRef } from 'react'
import { clearScene } from '../../utils/storage'

export default function ActionsMenu({
  elements, setElements, canvasRef, selectedIds,
  deleteSelected, duplicateSelected, onToggleLayers, imagesRef,
}) {
  const [open, setOpen] = useState(false)
  const importRef = useRef(null)

  const exportPNG = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const link = document.createElement('a')
    link.download = 'mutedraw-scene.png'
    link.href = canvas.toDataURL('image/png')
    link.click()
    setOpen(false)
  }

  const exportJSON = () => {
    const blob = new Blob([JSON.stringify({ elements }, null, 2)], { type: 'application/json' })
    const link = document.createElement('a')
    link.download = 'mutedraw-scene.json'
    link.href = URL.createObjectURL(blob)
    link.click()
    setOpen(false)
  }

  const importJSON = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target.result)
        if (data.elements) {
          setElements(data.elements)
          // Reload images
          for (const el of data.elements) {
            if (el.type === 'image' && el.dataUrl) {
              const img = new Image()
              img.src = el.dataUrl
              img.onload = () => { imagesRef.current[el.id] = img }
            }
          }
        }
      } catch (err) {
        console.error('Failed to import:', err)
      }
    }
    reader.readAsText(file)
    e.target.value = ''
    setOpen(false)
  }

  const handleClear = () => {
    if (window.confirm('Clear entire canvas?')) {
      setElements([])
      clearScene()
    }
    setOpen(false)
  }

  const shareScene = () => {
    const json = JSON.stringify({ elements })
    const encoded = btoa(encodeURIComponent(json))
    const url = `${window.location.origin}${window.location.pathname}?scene=${encoded}`
    navigator.clipboard.writeText(url).then(() => {
      alert('Scene link copied to clipboard!')
    }).catch(() => {
      prompt('Copy this link:', url)
    })
    setOpen(false)
  }

  return (
    <div className="actions-area">
      <button className="action-btn share-btn" onClick={shareScene} title="Share Scene">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/>
          <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
        </svg>
        Share
      </button>

      <button className="action-btn layers-toggle" onClick={onToggleLayers} title="Toggle Layers">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>
        </svg>
      </button>

      <button className="action-btn menu-toggle" onClick={() => setOpen(p => !p)} title="Actions">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <circle cx="12" cy="5" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="12" cy="19" r="1.5"/>
        </svg>
      </button>

      {open && (
        <div className="actions-dropdown">
          {selectedIds.length > 0 && (
            <>
              <button onClick={() => { duplicateSelected(); setOpen(false) }}>Duplicate Selected</button>
              <button onClick={() => { deleteSelected(); setOpen(false) }}>Delete Selected</button>
              <div className="dropdown-divider" />
            </>
          )}
          <button onClick={exportPNG}>Export PNG</button>
          <button onClick={exportJSON}>Export JSON</button>
          <button onClick={() => importRef.current?.click()}>Import JSON</button>
          <div className="dropdown-divider" />
          <button className="danger" onClick={handleClear}>Clear Canvas</button>
        </div>
      )}

      <input ref={importRef} type="file" accept=".json" style={{ display: 'none' }} onChange={importJSON} />
    </div>
  )
}
