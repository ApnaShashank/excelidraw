export default function LayersPanel({
  elements, selectedIds, setSelectedIds, updateElement,
  bringForward, sendBackward, onClose,
}) {
  const reversed = [...elements].reverse()

  const getLabel = (el) => {
    if (el.type === 'text') return `Text: "${(el.text || '').slice(0, 16)}"`
    if (el.type === 'image') return 'Image'
    if (el.type === 'frame') return el.label || 'Frame'
    if (el.type === 'embed') return `Embed: ${(el.url || '').slice(0, 16)}`
    return el.type.charAt(0).toUpperCase() + el.type.slice(1)
  }

  return (
    <div className="layers-panel">
      <div className="layers-header">
        <span>Layers</span>
        <button className="layers-close" onClick={onClose}>✕</button>
      </div>
      <div className="layers-list">
        {reversed.map(el => (
          <div
            key={el.id}
            className={`layer-item${selectedIds.includes(el.id) ? ' selected' : ''}`}
            onClick={() => setSelectedIds([el.id])}
          >
            <span className="layer-label">{getLabel(el)}</span>
            <div className="layer-controls">
              <button
                className={`layer-btn${el.visible === false ? ' off' : ''}`}
                onClick={(e) => { e.stopPropagation(); updateElement(el.id, { visible: el.visible === false ? true : false }) }}
                title={el.visible === false ? 'Show' : 'Hide'}
              >
                {el.visible === false ? '◻' : '◼'}
              </button>
              <button
                className={`layer-btn${el.locked ? ' on' : ''}`}
                onClick={(e) => { e.stopPropagation(); updateElement(el.id, { locked: !el.locked }) }}
                title={el.locked ? 'Unlock' : 'Lock'}
              >
                {el.locked ? '🔒' : '🔓'}
              </button>
              <button className="layer-btn" onClick={(e) => { e.stopPropagation(); bringForward(el.id) }} title="Up">↑</button>
              <button className="layer-btn" onClick={(e) => { e.stopPropagation(); sendBackward(el.id) }} title="Down">↓</button>
            </div>
          </div>
        ))}
        {elements.length === 0 && <div className="layers-empty">No elements yet</div>}
      </div>
    </div>
  )
}
