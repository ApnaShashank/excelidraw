import { useEffect, useRef, useState, useCallback } from 'react';
import { collaborationService } from '../services/collaboration';
import { useCanvasStore } from './useCanvasStore';

// Generate a consistent color based on user name
const generateColor = (name) => {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hue = Math.abs(hash % 360);
  return `hsl(${hue}, 70%, 50%)`;
};

export function useCollaboration(roomId, userName) {
  const { actions } = useCanvasStore();
  const [isConnected, setIsConnected] = useState(false);
  const [users, setUsers] = useState([]);
  const [cursors, setCursors] = useState({});
  const [chatMessages, setChatMessages] = useState([]);
  const [selections, setSelections] = useState({});
  const [userColorState] = useState(() => generateColor(userName || 'Anonymous'));
  const unsubscribeRef = useRef([]);

  // Connect to server and join room
  useEffect(() => {
    if (!roomId) return;

    collaborationService.connect();
    
    const unsubscribers = [];

    // Connection status
    unsubscribers.push(
      collaborationService.on('connected', () => {
        setIsConnected(true);
        collaborationService.joinRoom(roomId, userName, userColorState);
      })
    );

    unsubscribers.push(
      collaborationService.on('disconnected', () => {
        setIsConnected(false);
      })
    );

    // Room joined
    unsubscribers.push(
      collaborationService.on('room-joined', (data) => {
        // Load room elements
        if (data.elements && data.elements.length > 0) {
          actions.setElements(data.elements);
        }
        // Set existing users
        setUsers(data.users || []);
      })
    );

    // User presence
    unsubscribers.push(
      collaborationService.on('user-joined', (user) => {
        setUsers(prev => [...prev, user]);
      })
    );

    unsubscribers.push(
      collaborationService.on('user-left', ({ userId }) => {
        setUsers(prev => prev.filter(u => u.id !== userId));
        setCursors(prev => {
          const next = { ...prev };
          delete next[userId];
          return next;
        });
        setSelections(prev => {
          const next = { ...prev };
          delete next[userId];
          return next;
        });
      })
    );

    // Cursor tracking
    unsubscribers.push(
      collaborationService.on('cursor-update', ({ userId, x, y, name, color }) => {
        setCursors(prev => ({
          ...prev,
          [userId]: { x, y, name, color }
        }));
      })
    );

    // Element sync - remote changes
    unsubscribers.push(
      collaborationService.on('element-added', ({ element }) => {
        // Add element without triggering history
        actions.addElement(element, true);
      })
    );

    unsubscribers.push(
      collaborationService.on('element-updated', ({ id, updates }) => {
        actions.updateElement(id, updates, true);
      })
    );

    unsubscribers.push(
      collaborationService.on('element-deleted', ({ id }) => {
        actions.deleteElement(id, true);
      })
    );

    unsubscribers.push(
      collaborationService.on('elements-reordered', ({ elements }) => {
        actions.setElements(elements);
      })
    );

    // Selection changes
    unsubscribers.push(
      collaborationService.on('selection-changed', ({ userId, selectedIds, color }) => {
        setSelections(prev => ({
          ...prev,
          [userId]: { selectedIds, color }
        }));
      })
    );

    // Chat messages
    unsubscribers.push(
      collaborationService.on('chat-message', (message) => {
        setChatMessages(prev => [...prev, message]);
      })
    );

    unsubscribeRef.current = unsubscribers;

    return () => {
      unsubscribers.forEach(unsub => unsub());
      collaborationService.disconnect();
    };
  }, [roomId, userName, actions]);

  // Sync local changes to server
  const syncElementAdd = useCallback((element) => {
    collaborationService.addElement(element);
  }, []);

  const syncElementUpdate = useCallback((id, updates) => {
    collaborationService.updateElement(id, updates);
  }, []);

  const syncElementDelete = useCallback((id) => {
    collaborationService.deleteElement(id);
  }, []);

  const syncElementsReorder = useCallback((elements) => {
    collaborationService.reorderElements(elements);
  }, []);

  const syncSelection = useCallback((selectedIds) => {
    collaborationService.changeSelection(selectedIds);
  }, []);

  const updateCursor = useCallback((x, y) => {
    collaborationService.updateCursor(x, y);
  }, []);

  const sendChatMessage = useCallback((message) => {
    collaborationService.sendChatMessage(message);
  }, []);

  return {
    isConnected,
    users,
    cursors,
    chatMessages,
    selections,
    userColor: userColorState,
    syncElementAdd,
    syncElementUpdate,
    syncElementDelete,
    syncElementsReorder,
    syncSelection,
    updateCursor,
    sendChatMessage,
    clearChat: () => setChatMessages([])
  };
}
