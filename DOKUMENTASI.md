# 📞 Dokumentasi Proyek VoiceChat - Aplikasi VoIP

## 📋 Daftar Isi
1. [Gambaran Umum](#gambaran-umum)
2. [Arsitektur Sistem](#arsitektur-sistem)
3. [Struktur Proyek](#struktur-proyek)
4. [Komponen Server](#komponen-server)
5. [Komponen Client](#komponen-client)
6. [Fitur Utama](#fitur-utama)
7. [Teknologi yang Digunakan](#teknologi-yang-digunakan)
8. [Cara Menjalankan](#cara-menjalankan)
9. [API dan Event Socket.IO](#api-dan-event-socketio)
10. [Penjelasan Kode](#penjelasan-kode)

## 🎯 Gambaran Umum

VoiceChat adalah aplikasi Voice over IP (VoIP) real-time yang memungkinkan dua pengguna untuk melakukan panggilan suara dan bertukar pesan teks. Aplikasi ini dibangun menggunakan teknologi WebRTC untuk komunikasi peer-to-peer dan Socket.IO untuk signaling server.

### Fitur Utama:
- ✅ Panggilan suara real-time
- ✅ Chat text real-time
- ✅ Kontrol mikrofon (mute/unmute)
- ✅ Indikator status koneksi
- ✅ Indikator typing
- ✅ Interface yang responsif dan modern

## 🏗️ Arsitektur Sistem

```
┌─────────────────┐    WebSocket     ┌─────────────────┐    WebSocket     ┌─────────────────┐
│   Client A      │◄────────────────►│  Signaling      │◄────────────────►│   Client B      │
│   (Browser)     │                  │   Server        │                  │   (Browser)     │
└─────────────────┘                  └─────────────────┘                  └─────────────────┘
         ▲                                                                         ▲
         │                          WebRTC P2P Connection                          │
         └─────────────────────────────────────────────────────────────────────────┘
```

### Komponen Utama:
1. **Signaling Server** - Mengelola pertukaran informasi untuk membangun koneksi WebRTC
2. **Client Web** - Interface pengguna berbasis React untuk melakukan panggilan
3. **WebRTC** - Teknologi untuk komunikasi peer-to-peer langsung

## 📁 Struktur Proyek

```
voip-project/
├── server/                 # Backend signaling server
│   ├── index.js           # Server utama dengan Socket.IO
│   ├── package.json       # Dependencies server
│   └── package-lock.json
├── client-web/            # Frontend React application
│   ├── public/
│   │   └── vite.svg
│   ├── src/
│   │   ├── assets/
│   │   │   └── react.svg
│   │   ├── App.jsx        # Komponen utama aplikasi
│   │   ├── App.css        # Styling aplikasi
│   │   ├── main.jsx       # Entry point React
│   │   └── index.css      # Global styles
│   ├── index.html         # HTML template
│   ├── package.json       # Dependencies client
│   ├── vite.config.js     # Konfigurasi Vite
│   └── eslint.config.js   # Konfigurasi ESLint
└── DOKUMENTASI.md         # File dokumentasi ini
```

## 🖥️ Komponen Server

### File: `server/index.js`

Server berfungsi sebagai **signaling server** yang mengelola:

#### 1. **Inisialisasi Server**
```javascript
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
```
- Menggunakan Express.js untuk HTTP server
- Socket.IO untuk komunikasi real-time
- CORS diaktifkan untuk semua origin

#### 2. **Manajemen Pengguna**
```javascript
const connectedUsers = new Map();
```
- Menyimpan daftar pengguna yang terhubung
- Menggunakan Map dengan socket.id sebagai key

#### 3. **Event Handlers**

| Event | Fungsi | Parameter |
|-------|--------|-----------|
| `connection` | Pengguna terhubung | - |
| `call-user` | Memulai panggilan | `{offer, to}` |
| `make-answer` | Menjawab panggilan | `{answer, to}` |
| `ice-candidate` | Pertukaran ICE candidate | `{candidate, to}` |
| `update-mic-status` | Update status mikrofon | `{to, isMicOn}` |
| `end-call` | Mengakhiri panggilan | `{to}` |
| `send-message` | Mengirim pesan | `{to, message, timestamp}` |
| `typing` | Indikator mengetik | `{to, isTyping}` |
| `disconnect` | Pengguna terputus | - |

## 💻 Komponen Client

### File: `client-web/src/App.jsx`

Komponen React utama yang mengelola seluruh interface dan logika client.

#### 1. **State Management**
```javascript
const [myId, setMyId] = useState('');           // ID pengguna saat ini
const [targetId, setTargetId] = useState('');   // ID target panggilan
const [inCall, setInCall] = useState(false);    // Status dalam panggilan
const [localStream, setLocalStream] = useState(null);  // Stream audio lokal
const [isMicOn, setIsMicOn] = useState(true);   // Status mikrofon lokal
const [isRemoteMicOn, setIsRemoteMicOn] = useState(true); // Status mikrofon remote
const [connectionState, setConnectionState] = useState('new'); // Status koneksi WebRTC
const [messages, setMessages] = useState([]);   // Daftar pesan chat
const [showChat, setShowChat] = useState(false); // Tampilkan panel chat
```

#### 2. **WebRTC Configuration**
```javascript
const pcConfig = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' }
  ]
};
```
- Menggunakan Google STUN servers untuk NAT traversal

#### 3. **Fungsi Utama**

##### `createPeerConnection(remoteId)`
- Membuat koneksi WebRTC baru
- Menangani ICE candidates
- Menangani remote audio stream
- Memantau status koneksi

##### `getLocalStream()`
- Mengakses mikrofon pengguna
- Mengaktifkan echo cancellation, noise suppression, dan auto gain control

##### `startCall()`
- Memulai panggilan keluar
- Membuat offer WebRTC
- Mengirim offer ke target melalui signaling server

##### `handleIncomingCall(offer, from)`
- Menangani panggilan masuk
- Membuat answer WebRTC
- Mengirim answer kembali ke pemanggil

##### `endCall()`
- Mengakhiri panggilan
- Membersihkan resources
- Reset semua state

## 🎨 Styling dan UI

### File: `client-web/src/App.css`

#### 1. **Design System**
- **Warna Utama**: Gradient biru-ungu (`#667eea` → `#764ba2`)
- **Background**: Glass morphism effect dengan backdrop blur
- **Typography**: System fonts (Apple/Segoe UI/Roboto)

#### 2. **Komponen UI Utama**

##### Header
- Logo dengan animasi pulse
- Menampilkan ID pengguna saat ini
- Glass morphism background

##### Call Setup Card
- Form input untuk memasukkan ID target
- Tombol call dengan gradient background
- Hover effects dan transitions

##### Call Interface
- Avatar pengguna dengan indikator mikrofon
- Status koneksi real-time
- Control buttons (mic, end call, chat, speaker)

##### Chat Panel
- Sliding panel dari kanan
- Bubble chat dengan timestamp
- Typing indicator
- Scrollable message history

#### 3. **Animasi**
```css
@keyframes pulse {
  0% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.05); opacity: 0.8; }
  100% { transform: scale(1); opacity: 1; }
}
```

#### 4. **Responsive Design**
- Mobile-first approach
- Breakpoint pada 768px
- Chat panel fullscreen pada mobile

## 🚀 Fitur Utama

### 1. **Voice Calling**
- WebRTC peer-to-peer audio communication
- Real-time audio streaming
- Echo cancellation dan noise suppression
- Mic mute/unmute functionality

### 2. **Real-time Chat**
- Instant messaging selama panggilan
- Typing indicators
- Message timestamps
- Bubble chat interface

### 3. **Connection Management**
- Automatic connection state monitoring
- Visual connection status indicators
- Error handling untuk koneksi gagal
- Graceful disconnection handling

### 4. **User Experience**
- Modern glass morphism design
- Smooth animations dan transitions
- Responsive layout untuk semua device
- Intuitive control buttons

## 🛠️ Teknologi yang Digunakan

### Backend
- **Node.js** - Runtime JavaScript
- **Express.js** - Web framework
- **Socket.IO** - Real-time communication

### Frontend
- **React 19** - UI library
- **Vite** - Build tool dan dev server
- **Socket.IO Client** - WebSocket client
- **WebRTC API** - Peer-to-peer communication

### Development Tools
- **ESLint** - Code linting
- **Vite** - Fast development server
- **npm** - Package manager

## 🏃‍♂️ Cara Menjalankan

### Prerequisites
- Node.js (versi 16 atau lebih baru)
- npm atau yarn
- Browser modern dengan dukungan WebRTC

### Langkah-langkah:

#### 1. Clone dan Setup
```bash
cd "d:\Project Pribadi\voip-project"
```

#### 2. Install Dependencies Server
```bash
cd server
npm install
```

#### 3. Install Dependencies Client
```bash
cd ../client-web
npm install
```

#### 4. Jalankan Server
```bash
cd ../server
npm start
```
Server akan berjalan di `http://localhost:3000`

#### 5. Jalankan Client (Terminal baru)
```bash
cd ../client-web
npm run dev
```
Client akan berjalan di `http://localhost:5173`

#### 6. Testing
- Buka dua tab browser atau dua browser berbeda
- Salin ID dari satu tab ke tab lainnya
- Klik tombol "Call" untuk memulai panggilan

## 📡 API dan Event Socket.IO

### Client → Server Events

| Event | Payload | Deskripsi |
|-------|---------|-----------|
| `call-user` | `{offer, to}` | Memulai panggilan ke pengguna target |
| `make-answer` | `{answer, to}` | Mengirim jawaban untuk panggilan masuk |
| `ice-candidate` | `{candidate, to}` | Mengirim ICE candidate untuk koneksi |
| `update-mic-status` | `{to, isMicOn}` | Update status mikrofon ke pengguna lain |
| `end-call` | `{to}` | Mengakhiri panggilan |
| `send-message` | `{to, message, timestamp}` | Mengirim pesan chat |
| `typing` | `{to, isTyping}` | Indikator sedang mengetik |

### Server → Client Events

| Event | Payload | Deskripsi |
|-------|---------|-----------|
| `connect` | - | Konfirmasi koneksi berhasil |
| `call-made` | `{offer, from}` | Panggilan masuk dari pengguna lain |
| `answer-made` | `{answer, from}` | Jawaban diterima dari pengguna lain |
| `ice-candidate` | `{candidate, from}` | ICE candidate dari pengguna lain |
| `update-mic-status` | `{isMicOn}` | Status mikrofon pengguna lain berubah |
| `call-ended` | - | Panggilan diakhiri oleh pengguna lain |
| `call-error` | `{message}` | Error dalam proses panggilan |
| `receive-message` | `{from, message, timestamp}` | Pesan chat masuk |
| `user-typing` | `{isTyping}` | Pengguna lain sedang mengetik |

## 🔍 Penjelasan Kode Detail

### WebRTC Flow

#### 1. **Caller Side (Pemanggil)**
```javascript
// 1. Dapatkan media stream
const stream = await getLocalStream();

// 2. Buat peer connection
peerConnection.current = createPeerConnection(targetId);

// 3. Tambahkan local tracks
stream.getTracks().forEach(track => {
  peerConnection.current.addTrack(track, stream);
});

// 4. Buat offer
const offer = await peerConnection.current.createOffer();
await peerConnection.current.setLocalDescription(offer);

// 5. Kirim offer via signaling server
socket.emit('call-user', { offer, to: targetId });
```

#### 2. **Callee Side (Penerima)**
```javascript
// 1. Terima offer
socket.on('call-made', async ({ offer, from }) => {
  // 2. Set remote description
  await peerConnection.current.setRemoteDescription(offer);
  
  // 3. Buat answer
  const answer = await peerConnection.current.createAnswer();
  await peerConnection.current.setLocalDescription(answer);
  
  // 4. Kirim answer
  socket.emit('make-answer', { answer, to: from });
});
```

#### 3. **ICE Candidate Exchange**
```javascript
// Kirim ICE candidates
pc.onicecandidate = (event) => {
  if (event.candidate) {
    socket.emit('ice-candidate', {
      to: remoteId,
      candidate: event.candidate
    });
  }
};

// Terima ICE candidates
socket.on('ice-candidate', ({ candidate }) => {
  peerConnection.current.addIceCandidate(new RTCIceCandidate(candidate));
});
```

### Chat System

#### 1. **Mengirim Pesan**
```javascript
const sendMessage = () => {
  const messageData = {
    to: targetId,
    message: newMessage.trim(),
    timestamp: new Date().toISOString()
  };
  
  socket.emit('send-message', messageData);
  setMessages(prev => [...prev, { ...messageData, type: 'sent' }]);
};
```

#### 2. **Menerima Pesan**
```javascript
socket.on('receive-message', ({ from, message, timestamp }) => {
  setMessages(prev => [...prev, { from, message, timestamp, type: 'received' }]);
});
```

#### 3. **Typing Indicator**
```javascript
const handleMessageChange = (e) => {
  setNewMessage(e.target.value);
  
  if (!isTyping) {
    setIsTyping(true);
    socket.emit('typing', { to: targetId, isTyping: true });
  }
  
  // Stop typing after 1 second of inactivity
  clearTimeout(typingTimeoutRef.current);
  typingTimeoutRef.current = setTimeout(() => {
    setIsTyping(false);
    socket.emit('typing', { to: targetId, isTyping: false });
  }, 1000);
};
```

### Audio Control

#### 1. **Toggle Mikrofon**
```javascript
const toggleMic = () => {
  const audioTrack = localStream.getAudioTracks()[0];
  if (audioTrack) {
    audioTrack.enabled = !audioTrack.enabled;
    setIsMicOn(audioTrack.enabled);
    
    // Notify remote user
    socket.emit('update-mic-status', {
      to: targetId,
      isMicOn: audioTrack.enabled
    });
  }
};
```

#### 2. **Handle Remote Audio**
```javascript
pc.ontrack = (event) => {
  const remoteStream = event.streams[0];
  if (remoteAudio.current) {
    remoteAudio.current.srcObject = remoteStream;
    remoteAudio.current.play();
  }
};
```

## 🔧 Konfigurasi dan Optimasi

### WebRTC Optimasi
- Echo cancellation diaktifkan
- Noise suppression diaktifkan  
- Auto gain control diaktifkan
- STUN servers untuk NAT traversal

### Performance
- Efficient state management dengan React hooks
- Debounced typing indicators
- Optimized re-renders dengan proper dependencies

### Security
- CORS dikonfigurasi dengan benar
- No credential exposure
- Client-side input validation

## 🐛 Troubleshooting

### Masalah Umum:

1. **Mikrofon tidak terdeteksi**
   - Pastikan browser memiliki permission untuk akses mikrofon
   - Cek apakah mikrofon tidak digunakan aplikasi lain

2. **Koneksi gagal**
   - Pastikan kedua client terhubung ke server yang sama
   - Cek firewall dan network restrictions

3. **Audio tidak terdengar**
   - Klik tombol speaker untuk manual play
   - Cek volume sistem dan browser

4. **Chat tidak berfungsi**
   - Pastikan kedua pengguna dalam panggilan aktif
   - Cek koneksi Socket.IO

## 📈 Pengembangan Selanjutnya

### Fitur yang Bisa Ditambahkan:
- Video calling
- Group calling
- File sharing
- Screen sharing
- Call recording
- User authentication
- Contact list
- Call history
- Push notifications
- Mobile app (React Native)

### Optimasi Teknis:
- TURN server untuk better connectivity
- Database untuk persistent chat
- Redis untuk scalable signaling
- Load balancing untuk multiple servers
- End-to-end encryption
- Better error handling
- Unit testing
- CI/CD pipeline

---

**Dibuat dengan ❤️ untuk pembelajaran WebRTC dan real-time communication**