import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import authRoutes from './routes/authRoutes.js';
import purchaseRoutes from './routes/purchaseRoutes.js';
import announcementRoutes from './routes/announcementRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import milkmanRoutes from './routes/milkmanRoutes.js';

dotenv.config();

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(
  cors({
    origin: 'http://localhost:5500',
    credentials: true,
  })
);
app.use(cookieParser());

app.use('/api/auth', authRoutes);
app.use('/api/purchases', purchaseRoutes);
app.use('/api/announcements', announcementRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/milkman', milkmanRoutes);

app.get('/', (req, res) => {
  res.json({ message: 'Milkman backend is running' });
});

app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

export default app;
