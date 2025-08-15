# 🎯 **SETUP FINAL: App.jsx → Railway Server**

## ✅ **Perubahan yang Sudah Diterapkan**

### 1. **Socket.IO Connection** (App.jsx)
```javascript
// ✅ BENAR: Konek ke Railway server
const socket = io('https://backend-express-voip-production.up.railway.app/', {
  forceNew: true,
  transports: ['websocket']
});
```

### 2. **WebRTC Configuration** (App.jsx)
```javascript
// ✅ DIKEMBALIKAN: STUN/TURN servers untuk internet connection
const pcConfig = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun2.l.google.com:19302' },
    {
      urls: 'turn:openrelay.metered.ca:80',
      username: 'openrelayproject',
      credential: 'openrelayproject'
    }
    // ... dst
  ]
};
```

## 🚨 **YANG PERLU DIUPDATE di server/index.js**

### Current CORS (hanya support production):
```javascript
app.use(cors({
  origin: 'https://dev-group2.web.id',  // ❌ Hanya production
  methods: ['GET', 'POST'],
  credentials: true
}));
```

### Updated CORS (support development + production):
```javascript
const allowedOrigins = [
  'https://dev-group2.web.id',    // Production
  'http://localhost:5173',        // Development
  'http://127.0.0.1:5173'        // Alternative
];

app.use(cors({
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);
    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  methods: ['GET', 'POST'],
  credentials: true
}));

// Update Socket.IO CORS juga
const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    methods: ['GET', 'POST'],
    credentials: true
  }
});
```

## 🔄 **Alur Kerja yang Benar**

### **Development Flow:**
```
localhost:5173 (React) → Railway Server (Socket.IO) ← localhost:5173 (React)
                            ↓
                    WebRTC P2P Connection
                    (menggunakan STUN/TURN)
```

### **Production Flow:**
```
dev-group2.web.id (React) → Railway Server (Socket.IO) ← dev-group2.web.id (React)
                               ↓
                    WebRTC P2P Connection
                    (menggunakan STUN/TURN)
```

## 📋 **Action Items**

1. ✅ **App.jsx**: Sudah diupdate konek ke Railway
2. ✅ **WebRTC**: Sudah dikembalikan STUN/TURN servers
3. ❌ **server/index.js**: Perlu update CORS configuration
4. ❌ **Deploy**: Redeploy server ke Railway setelah CORS diupdate

## 🧪 **Testing**

Setelah CORS diupdate dan deploy:
1. Jalankan React: `npm run dev`
2. Buka `http://localhost:5173`
3. Test dengan 2 browser tabs
4. Voice call harus bisa jalan

## 🎉 **Result**

App.jsx sekarang sudah benar mengambil API dari server Railway (index.js), tinggal update CORS di server saja! 🚀
