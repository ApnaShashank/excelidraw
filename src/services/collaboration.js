import { io } from 'socket.io-client';

class CollaborationService {
  constructor() {
    this.socket = null;
    this.listeners = new Map();
    this.roomId = null;
    this.userName = null;
    this.userColor = null;
  }

  connect(serverUrl = 'http://localhost:3001') {
    if (this.socket) return;
    
    this.socket = io(serverUrl);
    
    this.socket.on('connect', () => {
      console.log('Connected to collaboration server');
      this.emit('connected');
    });

    this.socket.on('disconnect', () => {
      console.log('Disconnected from server');
      this.emit('disconnected');
    });

    // Room events
    this.socket.on('room-joined', (data) => {
      this.emit('room-joined', data);
    });

    // User presence
    this.socket.on('user-joined', (user) => {
      this.emit('user-joined', user);
    });

    this.socket.on('user-left', ({ userId }) => {
      this.emit('user-left', { userId });
    });

    // Cursor tracking
    this.socket.on('cursor-update', (data) => {
      this.emit('cursor-update', data);
    });

    // Element sync
    this.socket.on('element-added', (data) => {
      this.emit('element-added', data);
    });

    this.socket.on('element-updated', (data) => {
      this.emit('element-updated', data);
    });

    this.socket.on('element-deleted', (data) => {
      this.emit('element-deleted', data);
    });

    this.socket.on('elements-reordered', (data) => {
      this.emit('elements-reordered', data);
    });

    // Selection
    this.socket.on('selection-changed', (data) => {
      this.emit('selection-changed', data);
    });

    // Chat
    this.socket.on('chat-message', (message) => {
      this.emit('chat-message', message);
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  joinRoom(roomId, userName, userColor) {
    this.roomId = roomId;
    this.userName = userName;
    this.userColor = userColor;
    
    if (this.socket) {
      this.socket.emit('join-room', { roomId, userName, userColor });
    }
  }

  updateCursor(x, y) {
    if (this.socket) {
      this.socket.emit('cursor-move', { x, y });
    }
  }

  addElement(element) {
    if (this.socket) {
      this.socket.emit('element-add', { element });
    }
  }

  updateElement(id, updates) {
    if (this.socket) {
      this.socket.emit('element-update', { id, updates });
    }
  }

  deleteElement(id) {
    if (this.socket) {
      this.socket.emit('element-delete', { id });
    }
  }

  reorderElements(elements) {
    if (this.socket) {
      this.socket.emit('elements-reorder', { elements });
    }
  }

  changeSelection(selectedIds) {
    if (this.socket) {
      this.socket.emit('selection-change', { selectedIds });
    }
  }

  sendChatMessage(message) {
    if (this.socket) {
      this.socket.emit('chat-message', { message });
    }
  }

  // Event handling
  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event).add(callback);
    
    // Return unsubscribe function
    return () => {
      this.listeners.get(event)?.delete(callback);
    };
  }

  off(event, callback) {
    this.listeners.get(event)?.delete(callback);
  }

  emit(event, data) {
    this.listeners.get(event)?.forEach(callback => {
      try {
        callback(data);
      } catch (err) {
        console.error('Error in event listener:', err);
      }
    });
  }

  isConnected() {
    return this.socket?.connected || false;
  }

  getRoomId() {
    return this.roomId;
  }
}

// Singleton instance
export const collaborationService = new CollaborationService();

export default collaborationService;
