import React, { useEffect, useRef } from 'react';
import { useCanvasStore } from './useCanvasStore';

export default function ContextMenu({ x, y, onClose }) {
  const { state, actions } = useCanvasStore();
  const { selectedIds, elements } = state;
  const menuRef = useRef();

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  const selectedElements = elements.filter(el => selectedIds.includes(el.id));
  const hasSelection = selectedElements.length > 0;
  const hasMultipleSelection = selectedElements.length > 1;
  const isGroup = selectedElements.length === 1 && selectedElements[0]?.type === 'group';

  const menuItems = [
    { label: 'Cut', action: () => { actions.deleteSelected(); onClose(); }, disabled: !hasSelection },
    { label: 'Copy', action: () => { onClose(); }, disabled: !hasSelection },
    { label: 'Paste', action: () => { onClose(); }, disabled: true },
    { type: 'separator' },
    { label: 'Duplicate', action: () => { actions.duplicate(); onClose(); }, disabled: !hasSelection },
    { label: 'Delete', action: () => { actions.deleteSelected(); onClose(); }, disabled: !hasSelection },
    { type: 'separator' },
    { label: 'Group', action: () => { actions.group(); onClose(); }, disabled: !hasMultipleSelection },
    { label: 'Ungroup', action: () => { actions.ungroup(selectedElements[0].id); onClose(); }, disabled: !isGroup },
    { type: 'separator' },
    { label: 'Bring Forward', action: () => { 
      const idx = elements.findIndex(e => e.id === selectedElements[0].id);
      if (idx < elements.length - 1) actions.reorder(idx, idx + 1);
      onClose(); 
    }, disabled: !hasSelection || hasMultipleSelection },
    { label: 'Send Backward', action: () => { 
      const idx = elements.findIndex(e => e.id === selectedElements[0].id);
      if (idx > 0) actions.reorder(idx, idx - 1);
      onClose(); 
    }, disabled: !hasSelection || hasMultipleSelection },
  ];

  return (
    <div 
      ref={menuRef}
      className="context-menu"
      style={{ 
        position: 'fixed', 
        left: x, 
        top: y,
        zIndex: 1000,
      }}
    >
      {menuItems.map((item, index) => (
        item.type === 'separator' ? (
          <div key={index} className="context-menu-separator" />
        ) : (
          <button
            key={index}
            className="context-menu-item"
            onClick={item.action}
            disabled={item.disabled}
          >
            {item.label}
          </button>
        )
      ))}
    </div>
  );
}
