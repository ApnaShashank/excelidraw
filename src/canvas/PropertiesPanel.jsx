import React from 'react';
import { useCanvasStore } from './useCanvasStore';

export default function PropertiesPanel() {
  const { state, actions } = useCanvasStore();
  const { selectedIds, elements } = state;

  if (selectedIds.length === 0) return null;

  // Optimistically get selected elements
  const selected = elements.filter(el => selectedIds.includes(el.id));
  if (selected.length === 0) return null;

  const first = selected[0];
  const isMulti = selected.length > 1;

  const update = (key, value) => {
    selected.forEach(el => actions.updateElement(el.id, { [key]: value }));
  };

  const deleteEls = () => actions.deleteSelected();
  const duplicate = () => actions.duplicate();
  const toggleLock = () => update('locked', !first.locked);
  const group = () => actions.group();
  const ungroup = () => actions.ungroup(first.id);

  const bringForward = () => {
    if (isMulti) return;
    const idx = elements.findIndex(e => e.id === first.id);
    if (idx < elements.length - 1) actions.reorder(idx, idx + 1);
  };

  const sendBackward = () => {
    if (isMulti) return;
    const idx = elements.findIndex(e => e.id === first.id);
    if (idx > 0) actions.reorder(idx, idx - 1);
  };

  return (
    <div className="prop-panel">
      <div className="prop-header">
        {isMulti ? `${selected.length} items` : first.type} properties
      </div>

      {/* Stroke */}
      <div className="prop-section">
        <label>Stroke</label>
        <div className="prop-row">
          <input 
            type="color" 
            value={first.stroke || '#000000'} 
            onChange={e => update('stroke', e.target.value)} 
            title="Stroke Color"
          />
          <input 
            type="range" 
            min="1" max="20" step="1"
            value={first.strokeWidth || 2}
            onChange={e => update('strokeWidth', parseInt(e.target.value))}
            title="Stroke Width"
          />
          <span className="prop-val">{first.strokeWidth || 2}</span>
        </div>
        {['rect', 'diamond', 'circle', 'ellipse', 'line', 'arrow', 'pencil'].includes(first.type) && (
          <div className="prop-row">
            <select 
              value={first.strokeStyle || 'solid'}
              onChange={e => update('strokeStyle', e.target.value)}
              className="prop-select"
              title="Stroke Style"
            >
              <option value="solid">Solid</option>
              <option value="dashed">Dashed</option>
              <option value="dotted">Dotted</option>
            </select>
          </div>
        )}
        {first.type === 'rect' && (
          <div className="prop-row">
            <label style={{ fontSize: '0.7rem', minWidth: '60px' }}>Round</label>
            <input 
              type="range" 
              min="0" max="50" step="1"
              value={first.cornerRadius || 0}
              onChange={e => update('cornerRadius', parseInt(e.target.value))}
              title="Corner Radius"
            />
            <span className="prop-val">{first.cornerRadius || 0}</span>
          </div>
        )}
      </div>

      {/* Fill (not for lines) */}
      {!['line', 'arrow', 'pencil', 'group'].includes(first.type) && (
        <div className="prop-section">
          <label>Fill</label>
          <div className="prop-row">
            <input 
              type="color" 
              value={first.fill === 'transparent' ? '#ffffff' : first.fill} 
              onChange={e => update('fill', e.target.value)}
              disabled={first.fill === 'transparent'}
              title="Fill Color"
            />
            <button 
              className={`prop-btn-sm ${first.fill === 'transparent' ? 'active' : ''}`}
              onClick={() => update('fill', first.fill === 'transparent' ? '#ffffff' : 'transparent')}
            >
              /
            </button>
            <span className="prop-val" style={{fontSize: '0.6rem'}}>
               {first.fill === 'transparent' ? 'None' : 'Color'}
            </span>
          </div>
        </div>
      )}

      {/* Opacity */}
      <div className="prop-section">
        <label>Opacity</label>
        <div className="prop-row">
          <input 
            type="range" 
            min="0" max="1" step="0.1"
            value={first.opacity ?? 1}
            onChange={e => update('opacity', parseFloat(e.target.value))}
          />
          <span className="prop-val">{Math.round((first.opacity ?? 1) * 100)}%</span>
        </div>
      </div>

      {/* Text Specifics */}
      {first.type === 'text' && (
        <div className="prop-section">
          <label>Typography</label>
          <div className="prop-row">
             {[16, 24, 32, 48].map(size => (
               <button 
                 key={size}
                 className={`prop-btn-sm ${first.fontSize === size ? 'active' : ''}`}
                 onClick={() => update('fontSize', size)}
               >
                 {size}
               </button>
             ))}
          </div>
          <div className="prop-row">
             {['left', 'center', 'right'].map(align => (
               <button 
                 key={align}
                 className={`prop-btn-sm ${first.align === align ? 'active' : ''}`}
                 onClick={() => update('align', align)}
               >
                 {align === 'left' ? 'L' : align === 'center' ? 'C' : 'R'}
               </button>
             ))}
          </div>
        </div>
      )}
      
      <div className="prop-divider" />

      {/* Layering & Lock */}
      <div className="prop-section">
         <div className="prop-row" style={{ justifyContent: 'space-between' }}>
            <div className="prop-row" style={{ gap: 2 }}>
               {!isMulti && (
                 <>
                   <button className="prop-btn-sm" onClick={bringForward} title="Bring Forward">↑</button>
                   <button className="prop-btn-sm" onClick={sendBackward} title="Send Backward">↓</button>
                 </>
               )}
            </div>
            <button className={`prop-btn-sm ${first.locked ? 'active' : ''}`} onClick={toggleLock} title="Lock/Unlock">
               {first.locked ? '🔒' : '🔓'}
            </button>
         </div>
      </div>

      <div className="prop-actions">
         {selected.length > 1 && (
           <button className="prop-btn" onClick={group}>Group</button>
         )}
         {first.type === 'group' && (
           <button className="prop-btn" onClick={ungroup}>Ungroup</button>
         )}
         <button className="prop-btn" onClick={duplicate}>Duplicate</button>
         <button className="prop-btn prop-btn-danger" onClick={deleteEls}>Delete</button>
      </div>
    </div>
  );
}
