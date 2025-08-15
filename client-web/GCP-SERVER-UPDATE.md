# 🌐 **UPDATE: Koneksi ke GCP Server**

## ✅ **Yang Sudah Diupdate:**

### **Socket.IO Connection** (App.jsx)
```javascript
// ✅ UPDATED: Konek ke GCP server
const socket = io('http://34.121.13.94:6969', {
  forceNew: true,
  transports: ['websocket']
});
```

### **Server Status**
- 🟢 **GCP Server**: Online di `34.121.13.94:6969`
- 🟢 **Response**: `{"message":"🚀 VoIP Server is running!","status":"online"}`
- ⚠️ **CORS**: Hanya allow `https://dev-group2.web.id`

## 🚨 **CORS Issue untuk Development**

### **Current Server CORS:**
```
Access-Control-Allow-Origin: https://dev-group2.web.id
```

### **Problem:**
- ❌ `localhost:5173` akan di-block oleh CORS
- ✅ `https://dev-group2.web.id` bisa akses

## 🔧 **Solusi CORS**

Update server `index.js` di GCP dengan:

```javascript
// BEFORE
app.use(cors({
  origin: 'https://dev-group2.web.id',
  methods: ['GET', 'POST'],
  credentials: true
}));

// AFTER - Support multiple origins
const allowedOrigins = [
  'https://dev-group2.web.id',     // Production
  'http://localhost:5173',         // Development  
  'http://127.0.0.1:5173',        // Alternative localhost
  'http://34.121.13.94:6969'      // Direct GCP access
];

app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (mobile apps, etc.)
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

## 🎯 **Testing Current Setup**

### **Test Koneksi:**
1. Jalankan React: `npm run dev`
2. Buka browser console
3. Lihat apakah ada error CORS

### **Expected Error (jika CORS belum diupdate):**
```
Access to XMLHttpRequest at 'http://34.121.13.94:6969/socket.io/' 
from origin 'http://localhost:5173' has been blocked by CORS policy
```

### **Expected Success (setelah CORS diupdate):**
```
Connected with ID: [socket-id]
```

## 🚀 **Action Items**

1. ✅ **App.jsx**: Sudah diupdate ke GCP server
2. ❌ **Server CORS**: Perlu update di GCP untuk support localhost
3. ❌ **Redeploy**: Deploy ulang server ke GCP setelah CORS diupdate

## 🔄 **Alur yang Benar**

```
localhost:5173 (React) → GCP Server (34.121.13.94:6969) ← localhost:5173 (React)
                                    ↓
                        WebRTC P2P Connection
                        (menggunakan STUN/TURN)
```

Setelah CORS diupdate di server GCP, aplikasi akan bisa jalan sempurna! 🎉
