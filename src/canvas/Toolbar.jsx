import React, { useState, useEffect, useRef } from 'react';
import { useCanvasStore } from './useCanvasStore';
import { triggerImageUpload } from '../utils/imageHandler';

const Icon = ({ d }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

// Main tools - always visible
const MAIN_TOOLS = [
  { id: 'hand',      label: 'Hand',    key: 'H', icon: <Icon d="M18 11V6a2 2 0 0 0-4 0v1M14 7V4a2 2 0 0 0-4 0v6M10 5V4a2 2 0 0 0-4 0v8M6 12V9a2 2 0 0 0-4 0v7a8 8 0 0 0 8 8h2a8 8 0 0 0 8-8v-4a2 2 0 0 0-4 0" /> },
  { id: 'selection', label: 'Select',  key: 'V', icon: <Icon d="M3 3l7.07 16.97 2.51-7.39 7.39-2.51L3 3z" /> },
  { id: 'rect',      label: 'Rect',    key: 'R', icon: <Icon d="M3 3h18v18H3z" /> },
  { id: 'circle',    label: 'Circle',  key: 'O', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="9"/></svg> },
  { id: 'line',      label: 'Line',    key: 'L', icon: <Icon d="M4 20L20 4" /> },
  { id: 'arrow',     label: 'Arrow',   key: 'A', icon: <Icon d="M5 19L19 5M19 5H8M19 5v11" /> },
  { id: 'pencil',    label: 'Pencil',  key: 'P', icon: <Icon d="M17 3l4 4L7 21H3v-4L17 3z" /> },
  { id: 'text',      label: 'Text',    key: 'T', icon: <Icon d="M6 4h12M12 4v16" /> },
];

// More tools - in dropdown
const MORE_TOOLS = [
  { id: 'diamond',   label: 'Diamond', key: 'D', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2L22 12L12 22L2 12Z"/></svg> },
  { id: 'ellipse',   label: 'Ellipse', key: 'U', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><ellipse cx="12" cy="12" rx="10" ry="6"/></svg> },
  { id: 'image',     label: 'Image',   key: 'I', icon: <Icon d="M3 3h18v18H3zM8 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM21 15l-5-5L5 21" /> },
  { id: 'frame',     label: 'Frame',   key: 'F', icon: <Icon d="M3 3h18v18H3zM9 3v18M15 3v18M3 9h18M3 15h18" /> },
  { id: 'embed',     label: 'Embed',   key: 'E', icon: <Icon d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" /> },
  { id: 'laser',     label: 'Laser',   key: 'X', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/></svg> },
  { id: 'lasso',     label: 'Lasso',   key: 'Q', icon: <Icon d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z" /> },
];

export default function Toolbar() {
  const { state, actions } = useCanvasStore();
  const { activeTool } = state;
  const [position, setPosition] = useState('left');
  const [showMore, setShowMore] = useState(false);
  const moreMenuRef = useRef(null);

  useEffect(() => {
    const saved = localStorage.getItem('toolbar_pos');
    if (saved) {
      requestAnimationFrame(() => setPosition(saved));
    }
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setShowMore(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const togglePos = () => {
    const next = position === 'left' ? 'right' : 'left';
    setPosition(next);
    localStorage.setItem('toolbar_pos', next);
  };

  const handleToolClick = (id) => {
    if (id === 'image') {
      triggerImageUpload((element) => {
        actions.addElement(element);
        actions.setTool('selection');
      });
    } else {
      actions.setTool(id);
    }
    setShowMore(false);
  };

  // Check if active tool is in more menu
  const isMoreToolActive = MORE_TOOLS.some(t => t.id === activeTool);

  return (
    <div className={`toolbar toolbar-${position}`}>
      <button className="toolbar-toggle" onClick={togglePos} title="Switch Side">
        {position === 'left' ? '→' : '←'}
      </button>
      
      <div className="toolbar-divider" />
      
      {MAIN_TOOLS.map((tool) => (
        <button
          key={tool.id}
          className={`toolbar-btn ${activeTool === tool.id ? 'active' : ''}`}
          onClick={() => handleToolClick(tool.id)}
          data-tooltip={`${tool.label} (${tool.key})`}
        >
          {tool.icon}
        </button>
      ))}

      {/* More Tools Dropdown */}
      <div className="toolbar-more-container" ref={moreMenuRef}>
        <button
          className={`toolbar-btn ${isMoreToolActive ? 'active' : ''}`}
          onClick={() => setShowMore(!showMore)}
          data-tooltip="More Tools"
        >
          <Icon d="M12 5v14M5 12h14" />
        </button>
        
        {showMore && (
          <div className="toolbar-more-menu">
            {MORE_TOOLS.map((tool) => (
              <button
                key={tool.id}
                className={`toolbar-more-item ${activeTool === tool.id ? 'active' : ''}`}
                onClick={() => handleToolClick(tool.id)}
              >
                <span className="toolbar-more-icon">{tool.icon}</span>
                <span className="toolbar-more-label">{tool.label}</span>
                <span className="toolbar-more-key">{tool.key}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="toolbar-divider" />
      
      <button
        className={`toolbar-btn ${state.isToolLocked ? 'active' : ''}`}
        onClick={() => actions.toggleToolLock()}
        data-tooltip={`Tool Lock (${state.isToolLocked ? 'ON' : 'OFF'})`}
      >
        {state.isToolLocked ? (
          <Icon d="M12 17a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm6-9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2h1V5a5 5 0 0 1 10 0v3h1z" />
        ) : (
          <Icon d="M12 17a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm6-9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2h1V5a5 5 0 0 1 10 0v3h1zm-2 0H8V5a4 4 0 0 1 8 0v3z" />
        )}
      </button>
    </div>
  );
}
