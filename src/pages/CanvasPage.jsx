import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CanvasProvider, useCanvasStore } from '../canvas/useCanvasStore';
import CanvasStage from '../canvas/CanvasStage';
import Toolbar from '../canvas/Toolbar';
import PropertiesPanel from '../canvas/PropertiesPanel';
import ZoomControls from '../canvas/ZoomControls';
import ContextMenu from '../canvas/ContextMenu';
import RemoteCursors from '../canvas/RemoteCursors';
import ChatPanel from '../canvas/ChatPanel';
import ShareDialog from '../canvas/ShareDialog';
import { useCollaboration } from '../canvas/useCollaboration';
import { saveToStorage, loadFromStorage, clearStorage, exportToImage } from '../utils/serializer';
import '../styles/canvas.css';

function CanvasContent() {
  const { state, actions, stageRef } = useCanvasStore();
  const [searchParams] = useSearchParams();
  const [contextMenu, setContextMenu] = useState(null);
  const [showShareDialog, setShowShareDialog] = useState(false);
  const [userName] = useState(() => localStorage.getItem('userName') || `User ${Math.floor(Math.random() * 1000)}`);
  
  // Get room ID from URL or create new
  const roomId = searchParams.get('room') || null;
  const isCollaborating = !!roomId;
  
  // Initialize collaboration
  const {
    isConnected,
    users,
    cursors,
    chatMessages,
    syncElementAdd,
    updateCursor,
    sendChatMessage,
  } = useCollaboration(roomId, userName);

  /* ── Load saved scene ── */
  useEffect(() => {
    const saved = loadFromStorage();
    if (saved) actions.loadScene(saved);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ── Auto-save ── */
  useEffect(() => {
    // Only save locally if not in collaboration mode
    if (!isCollaborating) {
      saveToStorage(state.elements, state.canvasState);
    }
  }, [state.elements, state.canvasState, isCollaborating]);

  // Save username to localStorage
  useEffect(() => {
    localStorage.setItem('userName', userName);
  }, [userName]);

  /* ── Keyboard shortcuts ── */
  useEffect(() => {
    const onKey = (e) => {
      const tag = e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      // Undo / Redo
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        e.preventDefault();
        e.shiftKey ? actions.redo() : actions.undo();
        return;
      }

      // Delete
      if ((e.key === 'Delete' || e.key === 'Backspace') && state.selectedIds.length) {
        e.preventDefault();
        actions.deleteSelected();
        return;
      }

      // Duplicate
      if ((e.ctrlKey || e.metaKey) && e.key === 'd') {
        e.preventDefault();
        if (state.selectedIds.length) actions.duplicate();
        return;
      }

      // Group
      if ((e.ctrlKey || e.metaKey) && e.key === 'g') {
        e.preventDefault();
        if (state.selectedIds.length > 1) actions.group();
        return;
      }

      // Ungroup (Ctrl+Shift+G)
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'G') {
        e.preventDefault();
        const selectedGroup = state.elements.find(el => state.selectedIds.includes(el.id) && el.type === 'group');
        if (selectedGroup) actions.ungroup(selectedGroup.id);
        return;
      }

      // Tool shortcuts (single key, no modifier)
      if (!e.ctrlKey && !e.metaKey && !e.altKey) {
        const toolMap = { h:'hand', v:'selection', r:'rect', d:'diamond', o:'circle', u:'ellipse', l:'line', a:'arrow', p:'pencil', t:'text', f:'frame', e:'embed', x:'laser', q:'lasso' };
        const tool = toolMap[e.key.toLowerCase()];
        if (tool) actions.setTool(tool);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.selectedIds, actions]);

  const handleContextMenu = (e) => {
    e.preventDefault();
    setContextMenu({ x: e.clientX, y: e.clientY });
  };

  const handleCloseContextMenu = () => {
    setContextMenu(null);
  };

  const handleCreateRoom = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/rooms', { method: 'POST' });
      const data = await response.json();
      window.location.href = data.url;
    } catch (err) {
      console.error('Failed to create room:', err);
      alert('Failed to create room. Make sure server is running.');
    }
  };

  return (
    <div className="canvas-page" onContextMenu={handleContextMenu}>
      {/* Collaboration Status */}
      {isCollaborating && (
        <div className="collab-status">
          <div className={`collab-status-dot ${isConnected ? '' : 'offline'}`} />
          <span>{isConnected ? `Live • ${users.length + 1} users` : 'Connecting...'}</span>
        </div>
      )}

      <Toolbar />

      <div className="canvas-stage-wrapper" style={{ position: 'relative' }}>
        <CanvasStage 
          onCursorMove={updateCursor}
          syncElementAdd={syncElementAdd}
          isCollaborating={isCollaborating}
        />
        {/* Remote Cursors Overlay */}
        {isCollaborating && <RemoteCursors cursors={cursors} />}
      </div>

      <PropertiesPanel />
      <ZoomControls />

      <div className="actions-area">
        {isCollaborating ? (
          <button className="action-btn" onClick={() => setShowShareDialog(true)}>
            Share
          </button>
        ) : (
          <button className="action-btn" onClick={handleCreateRoom}>
            Live Collab
          </button>
        )}
        <button className="action-btn" onClick={() => {
          if (stageRef.current) exportToImage(stageRef);
        }}>Export</button>
        <button className="action-btn" onClick={() => {
          if (window.confirm('Clear entire canvas?')) {
            actions.setElements([]);
            clearStorage();
          }
        }}>Clear</button>
      </div>

      {/* Chat Panel */}
      {isCollaborating && (
        <ChatPanel 
          messages={chatMessages}
          onSendMessage={sendChatMessage}
          users={users}
        />
      )}

      {contextMenu && (
        <ContextMenu 
          x={contextMenu.x} 
          y={contextMenu.y} 
          onClose={handleCloseContextMenu} 
        />
      )}

      {showShareDialog && roomId && (
        <ShareDialog 
          roomId={roomId}
          onClose={() => setShowShareDialog(false)}
        />
      )}
    </div>
  );
}

export default function CanvasPage() {
  return (
    <CanvasProvider>
      <CanvasContent />
    </CanvasProvider>
  );
}
