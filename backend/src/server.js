const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const http = require('http');
const { Server } = require('socket.io');

// Import routes
const authRoutes = require('./services/auth/authRoutes');
const productRoutes = require('./services/product/productRoutes');
const inventoryRoutes = require('./services/inventory/inventoryRoutes');
const cartRoutes = require('./services/cart/cartRoutes');
const orderRoutes = require('./services/order/orderRoutes');
const paymentRoutes = require('./services/payment/paymentRoutes');
const notificationRoutes = require('./services/notification/notificationRoutes');
const { initNotificationListeners } = require('./services/notification/notificationController');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: ['http://localhost:3000', 'http://localhost:5173'], credentials: true }
});

// Middleware
app.use(cors({ origin: ['http://localhost:3000', 'http://localhost:5173'], credentials: true }));
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files for uploads
app.use('/uploads', express.static('uploads'));

// API Routes (v1)
const api = '/api/v1';
app.use(`${api}/auth`, authRoutes);
app.use(`${api}`, productRoutes);
app.use(`${api}`, inventoryRoutes);
app.use(`${api}`, cartRoutes);
app.use(`${api}`, orderRoutes);
app.use(`${api}`, paymentRoutes);
app.use(`${api}`, notificationRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'stationery-api', timestamp: new Date().toISOString() });
});

// API docs summary
app.get(`${api}`, (req, res) => {
  res.json({
    name: 'Stationery Business API',
    version: '1.0.0',
    endpoints: {
      auth: `${api}/auth/*`,
      products: `${api}/products`,
      categories: `${api}/categories`,
      inventory: `${api}/inventory`,
      cart: `${api}/cart`,
      orders: `${api}/orders`,
      payments: `${api}/payments`,
      notifications: `${api}/notifications`
    }
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('❌ Error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' ? { stack: err.stack } : {})
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Socket.io
io.on('connection', (socket) => {
  console.log('🔌 Client connected:', socket.id);
  
  socket.on('join', (userId) => {
    socket.join(userId);
    console.log(`👤 User ${userId} joined room`);
  });

  socket.on('disconnect', () => {
    console.log('🔌 Client disconnected:', socket.id);
  });
});

// Initialize notification event listeners
initNotificationListeners(io);

// Start server
const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`
  🏪 Stationery Business API
  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  🚀 Server running on http://localhost:${PORT}
  📡 API Base URL: http://localhost:${PORT}${api}
  🔌 WebSocket ready
  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  `);
});

module.exports = app;
