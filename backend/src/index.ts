import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import path from 'path';

import { config } from './config';
import { errorMiddleware } from './middlewares/error.middleware';
import { registerSocketHandlers } from './sockets/handlers';

// Routes imports
import authRoutes from './routes/auth.routes';
import workerRoutes from './routes/worker.routes';
import customerRoutes from './routes/customer.routes';
import jobRoutes from './routes/job.routes';
import adminRoutes from './routes/admin.routes';
import notificationRoutes from './routes/notification.routes';
import paymentRoutes from './routes/payment.routes';

const app = express();
const server = http.createServer(app);

// Enable Real-Time Socket.io connection
const io = new Server(server, {
  cors: {
    origin: '*', // For local development flexibility
    methods: ['GET', 'POST', 'PUT', 'DELETE']
  }
});
app.set('io', io);

// Middlewares
app.use(cors());
app.use(express.json({ limit: '10mb' })); // Higher limit for base64 uploads
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static file uploads directory serving
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

app.get('/', (req, res) => {
  res.status(200).send('Service Connect API Server is running. Access API endpoints at /api/...');
});

// Health Check
app.get('/health', (req, res) => {
  res.status(200).json({ success: true, message: 'Service Connect API Server is active' });
});

// Mount Routes
app.use('/api/auth', authRoutes);
app.use('/api/workers', workerRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/payments', paymentRoutes);

// Register WebSockets listeners
registerSocketHandlers(io);

// Global Error Handler Middleware
app.use(errorMiddleware);

// Boot Server
const PORT = config.port;
server.listen(PORT, () => {
  console.log(`\n======================================================`);
  console.log(`🚀 Service Connect Backend API server running on port: ${PORT}`);
  console.log(`🔧 Local uploads accessible at: http://localhost:${PORT}/uploads`);
  console.log(`📡 WebSocket Gateway ready and active`);
  console.log(`======================================================\n`);
});
