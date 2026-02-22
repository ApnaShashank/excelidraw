import React, { useState } from 'react';
import { useCanvasStore } from './useCanvasStore';

const TYPE_LABELS = {
  rect: '▭ Rect', diamond: '◆ Diamond', circle: '○ Circle', ellipse: '⬭ Ellipse', line: '— Line', arrow: '→ Arrow',
  pencil: '✎ Pencil', text: 'T Text', image: '▣ Image', frame: '⊞ Frame', embed: '⛓ Embed', group: '❒ Group',
};

export default function LayersPanel() {
  const { state, actions } = useCanvasStore();
  const { elements, selectedIds } = state;
  const [dragIdx, setDragIdx] = useState(null);
  const [show, setShow] = useState(true);

  if (!show) {
    return (
      <button className="layers-toggle" onClick={() => setShow(true)} title="Show Layers">
        Layers
      </button>
    );
  }

  // Show top-most first
  const reversed = [...elements].reverse();

  const handleDragStart = (e, realIdx) => {
    setDragIdx(realIdx);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDrop = (e, targetRealIdx) => {
    e.preventDefault();
    if (dragIdx == null || dragIdx === targetRealIdx) return;
    // Convert reversed indices to real indices
    const fromReal = elements.length - 1 - dragIdx;
    const toReal = elements.length - 1 - targetRealIdx;
    actions.reorder(fromReal, toReal);
    setDragIdx(null);
  };

  return (
    <div className="layers-panel">
      <div className="layers-header">
        <span>Layers</span>
        <button className="layers-close" onClick={() => setShow(false)}>✕</button>
      </div>
      <div className="layers-list">
        {elements.length === 0 && (
          <div className="layers-empty">No elements</div>
        )}
        {reversed.map((el, i) => (
          <div
            key={el.id}
            className={`layer-item${selectedIds.includes(el.id) ? ' selected' : ''}`}
            onClick={() => actions.setSelection([el.id])}
            draggable
            onDragStart={e => handleDragStart(e, i)}
            onDragOver={e => e.preventDefault()}
            onDrop={e => handleDrop(e, i)}
          >
            <span className="layer-label">
              {TYPE_LABELS[el.type] || el.type} <span style={{ opacity: 0.4 }}>#{el.id.slice(-4)}</span>
            </span>
            <div className="layer-controls">
              <button
                className={`layer-btn${el.locked ? '' : ' off'}`}
                title={el.locked ? 'Unlock' : 'Lock'}
                onClick={e => { e.stopPropagation(); actions.updateElement(el.id, { locked: !el.locked }); }}
              >🔒</button>
              <button
                className={`layer-btn${el.visible === false ? ' off' : ''}`}
                title={el.visible === false ? 'Show' : 'Hide'}
                onClick={e => { e.stopPropagation(); actions.updateElement(el.id, { visible: el.visible === false ? true : false }); }}
              >👁</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
