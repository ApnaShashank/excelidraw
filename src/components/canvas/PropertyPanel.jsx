import { useState } from 'react'

const FONTS = ['Cormorant Garamond', 'Georgia', 'Times New Roman', 'serif', 'Arial', 'Helvetica']
const SIZES = [
  { label: 'S', value: 16 },
  { label: 'M', value: 24 },
  { label: 'L', value: 36 },
  { label: 'XL', value: 52 },
]

export default function PropertyPanel({
  selectedEls, updateElement, deleteSelected, duplicateSelected,
  bringForward, sendBackward, groupSelected, setEditingText,
}) {
  const [linkInput, setLinkInput] = useState('')
  const [showLink, setShowLink] = useState(false)

  const el = selectedEls[0]
  const multi = selectedEls.length > 1
  const isText = el?.type === 'text'

  const set = (key, val) => {
    selectedEls.forEach(e => updateElement(e.id, { [key]: val }))
  }

  return (
    <div className="prop-panel">
      <div className="prop-header">
        <span>{multi ? `${selectedEls.length} selected` : el?.type || 'Element'}</span>
      </div>

      {/* Stroke */}
      <div className="prop-row">
        <label>Stroke</label>
        <input type="color" value={el?.strokeColor || '#1a1a1a'} onChange={e => set('strokeColor', e.target.value)} />
      </div>

      {/* Fill */}
      {el?.type !== 'line' && el?.type !== 'arrow' && el?.type !== 'pencil' && (
        <div className="prop-row">
          <label>Fill</label>
          <div className="prop-fill-group">
            <input type="color" value={el?.fillColor === 'transparent' ? '#e8ddcf' : (el?.fillColor || '#e8ddcf')} onChange={e => set('fillColor', e.target.value)} />
            <button className="prop-btn-sm" onClick={() => set('fillColor', 'transparent')} title="No fill">✕</button>
          </div>
        </div>
      )}

      {/* Stroke Width */}
      <div className="prop-row">
        <label>Width</label>
        <input type="range" min="1" max="20" value={el?.strokeWidth || 2} onChange={e => set('strokeWidth', Number(e.target.value))} />
        <span className="prop-val">{el?.strokeWidth || 2}</span>
      </div>

      {/* Opacity */}
      <div className="prop-row">
        <label>Opacity</label>
        <input type="range" min="0" max="1" step="0.05" value={el?.opacity ?? 1} onChange={e => set('opacity', Number(e.target.value))} />
        <span className="prop-val">{Math.round((el?.opacity ?? 1) * 100)}%</span>
      </div>

      {/* Text-specific */}
      {isText && !multi && (
        <>
          <div className="prop-divider" />
          <div className="prop-row">
            <label>Font</label>
            <select value={el.fontFamily || 'Cormorant Garamond'} onChange={e => set('fontFamily', e.target.value)}>
              {FONTS.map(f => <option key={f} value={f}>{f}</option>)}
            </select>
          </div>
          <div className="prop-row">
            <label>Size</label>
            <div className="prop-size-group">
              {SIZES.map(s => (
                <button key={s.label} className={`prop-btn-sm${el.fontSize === s.value ? ' active' : ''}`} onClick={() => set('fontSize', s.value)}>{s.label}</button>
              ))}
              <input type="number" className="prop-size-input" value={el.fontSize || 24} min="8" max="200" onChange={e => set('fontSize', Number(e.target.value))} />
            </div>
          </div>
          <div className="prop-row">
            <label>Align</label>
            <div className="prop-align-group">
              {['left', 'center', 'right'].map(a => (
                <button key={a} className={`prop-btn-sm${(el.textAlign || 'left') === a ? ' active' : ''}`} onClick={() => set('textAlign', a)}>
                  {a === 'left' ? '⫷' : a === 'center' ? '≡' : '⫸'}
                </button>
              ))}
            </div>
          </div>
          <button className="prop-btn" onClick={() => setEditingText(el.id)}>Edit Text</button>
        </>
      )}

      <div className="prop-divider" />

      {/* Layer ordering */}
      {!multi && (
        <div className="prop-row">
          <label>Layer</label>
          <div className="prop-layer-group">
            <button className="prop-btn-sm" onClick={() => bringForward(el.id)} title="Bring Forward">↑</button>
            <button className="prop-btn-sm" onClick={() => sendBackward(el.id)} title="Send Backward">↓</button>
          </div>
        </div>
      )}

      {/* Lock */}
      <div className="prop-row">
        <label>Lock</label>
        <button className="prop-btn-sm" onClick={() => set('locked', !el?.locked)}>
          {el?.locked ? '🔒' : '🔓'}
        </button>
      </div>

      {/* Link */}
      {!multi && (
        <div className="prop-row prop-row-col">
          <button className="prop-btn-sm" onClick={() => setShowLink(p => !p)}>🔗 Link</button>
          {showLink && (
            <div className="prop-link-input">
              <input type="text" placeholder="https://..." value={el?.link || linkInput} onChange={e => { setLinkInput(e.target.value); set('link', e.target.value) }} />
            </div>
          )}
        </div>
      )}

      <div className="prop-divider" />

      {/* Multi-select actions */}
      {multi && (
        <button className="prop-btn" onClick={groupSelected}>Group Together</button>
      )}

      <div className="prop-actions">
        <button className="prop-btn" onClick={duplicateSelected}>Duplicate</button>
        <button className="prop-btn prop-btn-danger" onClick={deleteSelected}>Delete</button>
      </div>
    </div>
  )
}
