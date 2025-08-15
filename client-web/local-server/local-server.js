const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');

const app = express();
const server = http.createServer(app);

// Enable CORS for all routes
app.use(cors({
  origin: ["http://localhost:5173", "http://127.0.0.1:5173"],
  credentials: true
}));

const io = socketIo(server, {
  cors: {
    origin: ["http://localhost:5173", "http://127.0.0.1:5173"],
    methods: ["GET", "POST"],
    credentials: true
  }
});

// Store connected users
const users = new Map();

io.on('connection', (socket) => {
  console.log(`🔌 User connected: ${socket.id}`);
  
  // Store user
  users.set(socket.id, { id: socket.id, socket });
  
  // Handle call initiation
  socket.on('call-user', ({ offer, to }) => {
    console.log(`📞 Call from ${socket.id} to ${to}`);
    const targetUser = users.get(to);
    if (targetUser) {
      targetUser.socket.emit('call-made', { offer, from: socket.id });
    } else {
      socket.emit('call-error', { message: 'User not found' });
    }
  });

  // Handle call answer
  socket.on('make-answer', ({ answer, to }) => {
    console.log(`✅ Answer from ${socket.id} to ${to}`);
    const targetUser = users.get(to);
    if (targetUser) {
      targetUser.socket.emit('answer-made', { answer, from: socket.id });
    }
  });

  // Handle ICE candidates
  socket.on('ice-candidate', ({ candidate, to }) => {
    console.log(`🧊 ICE candidate from ${socket.id} to ${to}`);
    const targetUser = users.get(to);
    if (targetUser) {
      targetUser.socket.emit('ice-candidate', { candidate, from: socket.id });
    }
  });

  // Handle call rejection
  socket.on('call-rejected', ({ to }) => {
    console.log(`❌ Call rejected by ${socket.id}`);
    const targetUser = users.get(to);
    if (targetUser) {
      targetUser.socket.emit('call-rejected', { from: socket.id });
    }
  });

  // Handle call end
  socket.on('end-call', ({ to }) => {
    console.log(`📴 Call ended by ${socket.id}`);
    const targetUser = users.get(to);
    if (targetUser) {
      targetUser.socket.emit('call-ended', { from: socket.id });
    }
  });

  // Handle mic status update
  socket.on('update-mic-status', ({ isMicOn, to }) => {
    console.log(`🎤 Mic ${isMicOn ? 'ON' : 'OFF'} from ${socket.id}`);
    const targetUser = users.get(to);
    if (targetUser) {
      targetUser.socket.emit('update-mic-status', { isMicOn, from: socket.id });
    }
  });

  // Handle chat messages
  socket.on('send-message', ({ message, to, timestamp }) => {
    console.log(`💬 Message from ${socket.id} to ${to}: ${message}`);
    const targetUser = users.get(to);
    if (targetUser) {
      targetUser.socket.emit('receive-message', { 
        from: socket.id, 
        message, 
        timestamp 
      });
    }
  });

  // Handle typing indicator
  socket.on('typing', ({ isTyping, to }) => {
    const targetUser = users.get(to);
    if (targetUser) {
      targetUser.socket.emit('user-typing', { isTyping, from: socket.id });
    }
  });

  // Handle disconnection
  socket.on('disconnect', () => {
    console.log(`❌ User disconnected: ${socket.id}`);
    users.delete(socket.id);
    
    // Notify other users about disconnection
    users.forEach((user) => {
      user.socket.emit('user-disconnected', { userId: socket.id });
    });
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`🚀 Local VoIP Server running on http://localhost:${PORT}`);
  console.log(`📱 Frontend should connect to: http://localhost:${PORT}`);
});
