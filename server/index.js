const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();

// Allow development and any origin for now
app.use(cors({
  origin: true, // Allow all origins for development
  methods: ['GET', 'POST'],
  credentials: true
}));

// Simple test endpoints
app.get('/', (req, res) => {
  res.json({
    message: '🚀 VoIP Server is running!',
    status: 'online',
    timestamp: new Date().toISOString(),
    connectedUsers: connectedUsers.size
  });
});

app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    connectedUsers: connectedUsers.size
  });
});

app.get('/test', (req, res) => {
  res.json({
    message: 'Test endpoint working!',
    method: req.method,
    url: req.url,
    headers: req.headers,
    timestamp: new Date().toISOString()
  });
});

// Create HTTP server (Railway will provide HTTPS automatically)
const server = http.createServer(app);

// Create Socket.IO server and allow CORS from any origin
const io = new Server(server, {
  cors: {
    origin: true, // Allow all origins for development
    methods: ['GET', 'POST']
  }
});

// In-memory store for connected users
const connectedUsers = new Map();

io.on('connection', socket => {
  console.log(`✅ User connected: ${socket.id} | Total users: ${connectedUsers.size + 1}`);
  connectedUsers.set(socket.id, { socketId: socket.id, connected: true, connectedAt: new Date() });

  socket.on('call-user', data => {
    if (connectedUsers.has(data.to)) {
      io.to(data.to).emit('call-made', {
        offer: data.offer,
        from: socket.id
      });
    } else {
      socket.emit('call-error', { message: 'User not found or offline' });
    }
  });

  socket.on('make-answer', data => {
    if (connectedUsers.has(data.to)) {
      io.to(data.to).emit('answer-made', {
        answer: data.answer,
        from: socket.id
      });
    }
  });

  socket.on('ice-candidate', data => {
    if (connectedUsers.has(data.to)) {
      io.to(data.to).emit('ice-candidate', {
        candidate: data.candidate,
        from: socket.id
      });
    }
  });

  socket.on('update-mic-status', ({ to, isMicOn }) => {
    if (connectedUsers.has(to)) {
      io.to(to).emit('update-mic-status', { isMicOn });
    }
  });

  socket.on('end-call', ({ to }) => {
    if (connectedUsers.has(to)) {
      io.to(to).emit('call-ended');
    }
  });

  socket.on('call-rejected', ({ to }) => {
    if (connectedUsers.has(to)) {
      io.to(to).emit('call-rejected');
    }
  });

  socket.on('send-message', ({ to, message, timestamp }) => {
    if (connectedUsers.has(to)) {
      io.to(to).emit('receive-message', {
        from: socket.id,
        message,
        timestamp
      });
    }
  });

  socket.on('typing', ({ to, isTyping }) => {
    if (connectedUsers.has(to)) {
      io.to(to).emit('user-typing', { isTyping });
    }
  });

  socket.on('disconnect', () => {
    connectedUsers.delete(socket.id);
    console.log(`❌ User disconnected: ${socket.id} | Remaining users: ${connectedUsers.size}`);
  });
});

// Railway will automatically set PORT
const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || '0.0.0.0';

server.listen(PORT, HOST, () => {
  console.log(`🚀 Server is running on ${HOST}:${PORT}`);
});
