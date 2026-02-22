import React from 'react';
import { useCanvasStore } from './useCanvasStore';

export default function ZoomControls() {
  const { state, actions } = useCanvasStore();
  const { canvasState } = state;
  const zoom = canvasState.zoom || 1;

  const handleZoomIn = () => {
    const newZoom = Math.min(zoom * 1.1, 4);
    actions.setCanvasState({ ...canvasState, zoom: newZoom });
  };

  const handleZoomOut = () => {
    const newZoom = Math.max(zoom / 1.1, 0.2);
    actions.setCanvasState({ ...canvasState, zoom: newZoom });
  };

  const handleReset = () => {
    actions.setCanvasState({ ...canvasState, zoom: 1 });
  };

  return (
    <div className="zoom-controls">
      <button className="zoom-btn" onClick={handleZoomOut} title="Zoom Out">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
      </button>
      <button className="zoom-val" onClick={handleReset} title="Reset Zoom">
        {Math.round(zoom * 100)}%
      </button>
      <button className="zoom-btn" onClick={handleZoomIn} title="Zoom In">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="12" y1="5" x2="12" y2="19" />
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
      </button>
    </div>
  );
}
