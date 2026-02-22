import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import { v4 as uuidv4 } from 'uuid';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.json());

// Store rooms and their data
const rooms = new Map();

// Store user information
const users = new Map();

// Generate unique room ID
app.post('/api/rooms', (req, res) => {
  const roomId = uuidv4().slice(0, 8);
  rooms.set(roomId, {
    id: roomId,
    elements: [],
    users: new Map(),
    createdAt: Date.now()
  });
  res.json({ roomId, url: `http://localhost:5173/canvas?room=${roomId}` });
});

// Get room info
app.get('/api/rooms/:roomId', (req, res) => {
  const room = rooms.get(req.params.roomId);
  if (!room) {
    return res.status(404).json({ error: 'Room not found' });
  }
  res.json({
    id: room.id,
    userCount: room.users.size,
    createdAt: room.createdAt
  });
});

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);
  
  let currentRoom = null;
  let userInfo = null;

  // Join a room
  socket.on('join-room', ({ roomId, userName, userColor }) => {
    if (currentRoom) {
      socket.leave(currentRoom);
      const oldRoom = rooms.get(currentRoom);
      if (oldRoom) {
        oldRoom.users.delete(socket.id);
        socket.to(currentRoom).emit('user-left', { userId: socket.id });
      }
    }

    socket.join(roomId);
    currentRoom = roomId;
    
    // Create or get room
    if (!rooms.has(roomId)) {
      rooms.set(roomId, {
        id: roomId,
        elements: [],
        users: new Map(),
        createdAt: Date.now()
      });
    }
    
    const room = rooms.get(roomId);
    
    // Store user info
    userInfo = {
      id: socket.id,
      name: userName || `User ${socket.id.slice(0, 4)}`,
      color: userColor || `hsl(${Math.random() * 360}, 70%, 50%)`,
      cursor: { x: 0, y: 0 }
    };
    users.set(socket.id, userInfo);
    room.users.set(socket.id, userInfo);
    
    // Send current room state to new user
    socket.emit('room-joined', {
      roomId,
      elements: room.elements,
      users: Array.from(room.users.values()).filter(u => u.id !== socket.id)
    });
    
    // Notify others about new user
    socket.to(roomId).emit('user-joined', userInfo);
    
    console.log(`${userInfo.name} joined room ${roomId}`);
  });

  // Handle cursor movement
  socket.on('cursor-move', ({ x, y }) => {
    if (!currentRoom || !userInfo) return;
    
    userInfo.cursor = { x, y };
    socket.to(currentRoom).emit('cursor-update', {
      userId: socket.id,
      x,
      y,
      name: userInfo.name,
      color: userInfo.color
    });
  });

  // Handle element operations
  socket.on('element-add', ({ element }) => {
    if (!currentRoom) return;
    
    const room = rooms.get(currentRoom);
    room.elements.push(element);
    
    socket.to(currentRoom).emit('element-added', { element, userId: socket.id });
  });

  socket.on('element-update', ({ id, updates }) => {
    if (!currentRoom) return;
    
    const room = rooms.get(currentRoom);
    const index = room.elements.findIndex(el => el.id === id);
    if (index !== -1) {
      room.elements[index] = { ...room.elements[index], ...updates };
      socket.to(currentRoom).emit('element-updated', { id, updates, userId: socket.id });
    }
  });

  socket.on('element-delete', ({ id }) => {
    if (!currentRoom) return;
    
    const room = rooms.get(currentRoom);
    room.elements = room.elements.filter(el => el.id !== id);
    socket.to(currentRoom).emit('element-deleted', { id, userId: socket.id });
  });

  socket.on('elements-reorder', ({ elements }) => {
    if (!currentRoom) return;
    
    const room = rooms.get(currentRoom);
    room.elements = elements;
    socket.to(currentRoom).emit('elements-reordered', { elements, userId: socket.id });
  });

  // Handle selection changes
  socket.on('selection-change', ({ selectedIds }) => {
    if (!currentRoom || !userInfo) return;
    socket.to(currentRoom).emit('selection-changed', {
      userId: socket.id,
      selectedIds,
      color: userInfo.color
    });
  });

  // Handle chat messages
  socket.on('chat-message', ({ message }) => {
    if (!currentRoom || !userInfo) return;
    
    const chatMessage = {
      id: uuidv4(),
      userId: socket.id,
      userName: userInfo.name,
      userColor: userInfo.color,
      message,
      timestamp: Date.now()
    };
    
    io.to(currentRoom).emit('chat-message', chatMessage);
  });

  // Handle disconnect
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
    
    if (currentRoom) {
      const room = rooms.get(currentRoom);
      if (room) {
        room.users.delete(socket.id);
        socket.to(currentRoom).emit('user-left', { userId: socket.id });
      }
    }
    
    users.delete(socket.id);
  });
});

const PORT = 3001;
httpServer.listen(PORT, () => {
  console.log(`ExceliDraw server running on port ${PORT}`);
});
