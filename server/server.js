import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import pool from './db.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

import masterRoutes from './routes/masters.js';
import dashboardRoutes from './routes/dashboard.js';
import assetRoutes from './routes/assets.js';
import userRoutes from './routes/users.js';
import assignmentRoutes from './routes/assignments.js';
import vendorRoutes from './routes/vendors.js';
import withdrawalRoutes from './routes/withdrawals.js';
import authRoutes from './routes/auth.js';
import { authenticateToken, adminToChange } from './middleware/auth.js';

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET is not set. Copy server/.env.example to server/.env and fill it in.');
  process.exit(1);
}

app.use('/api/masters', authenticateToken, adminToChange, masterRoutes);
app.use('/api/dashboard', authenticateToken, adminToChange, dashboardRoutes);
app.use('/api/assets', authenticateToken, adminToChange, assetRoutes);
app.use('/api/users', authenticateToken, adminToChange, userRoutes);
app.use('/api/assignments', authenticateToken, adminToChange, assignmentRoutes);
app.use('/api/vendors', authenticateToken, adminToChange, vendorRoutes);
app.use('/api/withdrawals', authenticateToken, adminToChange, withdrawalRoutes);
app.use('/api/auth', authRoutes);

const PORT = process.env.PORT || 5000;

// Health Check
app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
  } catch (error) {
    res.status(500).json({ status: 'error', database: 'disconnected', error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
