# 🔄 Update Server CORS Configuration

Untuk server Railway di `server/index.js`, Anda perlu update CORS configuration agar mendukung development local:

## Current Configuration:
```javascript
app.use(cors({
  origin: 'https://dev-group2.web.id',
  methods: ['GET', 'POST'],
  credentials: true
}));
```

## Updated Configuration:
```javascript
// Allow multiple origins for development and production
const allowedOrigins = [
  'https://dev-group2.web.id',          // Production domain
  'http://localhost:5173',              // Local development
  'http://127.0.0.1:5173',             // Alternative local
  'http://localhost:3000'               // Alternative port
];

app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (mobile apps, Postman, etc.)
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
```

## Socket.IO CORS Update:
```javascript
const io = new Server(server, {
  cors: {
    origin: allowedOrigins,  // Use the same array
    methods: ['GET', 'POST'],
    credentials: true
  }
});
```

## ✅ Current Status:
- **Frontend**: Kembali konek ke Railway server
- **Backend**: Sudah deploy di Railway  
- **CORS**: Perlu update untuk support localhost

## 🚀 Next Steps:
1. Update `server/index.js` dengan CORS config di atas
2. Redeploy ke Railway
3. Test koneksi dari localhost:5173

Setelah CORS diupdate, aplikasi akan bisa:
- Development: `localhost:5173` → Railway server
- Production: `dev-group2.web.id` → Railway server
