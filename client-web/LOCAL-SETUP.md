# 🏠 Local VoIP Setup Guide

## ✅ Perubahan yang Sudah Dibuat

### 1. **WebRTC Configuration** (App.jsx)
- ❌ Removed external STUN/TURN servers
- ✅ Configured for local network only
- 🎯 Works within same WiFi/LAN network

### 2. **Socket.IO Connection** (App.jsx)
- ❌ `https://backend-express-voip-production.up.railway.app/`
- ✅ `http://localhost:3001`

### 3. **Local Server Created**
- 📁 `local-server/local-server.js` - Express + Socket.IO server
- 📦 `local-server/package.json` - Server dependencies
- 🚀 Running on `http://localhost:3001`

## 🎯 **Cara Menggunakan**

### **Terminal 1: Local Server**
```bash
cd local-server
npm start
```

### **Terminal 2: React App**
```bash
npm run dev
```

## 🌐 **Akses Aplikasi**

1. **Komputer Host**: `http://localhost:5173`
2. **Komputer Lain di LAN**: `http://[IP-ADDRESS]:5173`

### **Cara Cek IP Address**
```bash
# Windows
ipconfig

# Look for "IPv4 Address" contoh: 192.168.1.100
```

## 🔧 **Testing Scenario**

### **Same Computer** (untuk testing)
1. Buka 2 browser windows
2. Window 1: Copy ID yang muncul
3. Window 2: Paste ID dan klik Call

### **Different Computers** (real usage)
1. **Komputer A**: Akses `http://192.168.1.100:5173`
2. **Komputer B**: Akses `http://192.168.1.100:5173`
3. Share ID dan mulai panggilan

## ⚡ **Keuntungan Local Setup**

✅ **No Internet Required** - Works offline
✅ **Faster Connection** - No external servers
✅ **Better Privacy** - Data stays in local network  
✅ **Lower Latency** - Direct peer-to-peer
✅ **No Server Costs** - Free forever
✅ **Full Control** - Your own infrastructure

## 🚫 **Limitations**

❌ **Same Network Only** - Both users must be on same WiFi/LAN
❌ **No NAT Traversal** - Won't work across different networks
❌ **No TURN Relay** - If direct connection fails, no fallback

## 🔄 **Untuk Akses Internet (Optional)**

Jika butuh akses internet nanti, tinggal ganti kembali:

```jsx
// For Internet Access
const pcConfig = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    // ... TURN servers
  ]
};

// Socket connection to cloud server
const socket = io('your-cloud-server-url');
```

## 🎉 **Status**

🟢 **Local Server**: Running on port 3001
🟢 **React App**: Running on port 5173  
🟢 **WebRTC**: Configured for local network
🟢 **Ready to Use**: ✅

Sekarang aplikasi VoIP Anda bisa digunakan tanpa internet! 🎊
