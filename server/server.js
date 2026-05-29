require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const path    = require('path');
const connectDB = require('./config/db');

const authRoutes        = require('./routes/authRoutes');
const itemRoutes        = require('./routes/itemRoutes');
const userRoutes        = require('./routes/userRoutes');
const transactionRoutes = require('./routes/transactionRoutes');
const adminRoutes       = require('./routes/adminRoutes');

const app = express();

connectDB();

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (mobile apps, curl, Postman)
    if (!origin) return callback(null, true);
    // Allow any localhost port during development
    if (/^http:\/\/localhost(:\d+)?$/.test(origin)) return callback(null, true);
    // In production, restrict to the configured CLIENT_ORIGIN
    if (origin === process.env.CLIENT_ORIGIN) return callback(null, true);
    callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
}));
app.use(express.json({ limit: '50mb' })); // 50mb to allow multiple base64 product images
app.use(express.urlencoded({ extended: false, limit: '50mb' }));

// ── API Routes ────────────────────────────────────────────────────────
app.use('/api/auth',         authRoutes);
app.use('/api/items',        itemRoutes);
app.use('/api/users',        userRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/admin',        adminRoutes);

// ── Static file serving (production / Docker) ─────────────────────────
// In production the Dockerfile copies the Vite build output to client/dist
// (relative to the project root, one level above this file).
if (process.env.NODE_ENV === 'production') {
  const distPath = path.join(__dirname, '..', 'client', 'dist');

  // Serve static assets (JS, CSS, images, etc.)
  app.use(express.static(distPath));

  // SPA fallback — any route not matched by the API returns index.html
  // so React Router can handle client-side navigation
  app.get('*', (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
} else {
  // Development: Vite dev server handles the frontend on its own port
  app.get('/', (req, res) => res.json({ message: '🚀 LendIt API is up and running!' }));

  app.use((req, res) => res.status(404).json({ message: 'Route not found' }));
}

// ── Global error handler ──────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({ message: err.message || 'Internal Server Error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🌐 Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});
