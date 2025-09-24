import express from 'express';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/user.model.js';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// ✅ Middleware to log timestamp
app.use((req, res, next) => {
  console.log(`Timestamp: ${new Date().toISOString()}`);
  next();
});

// ✅ Connect MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('MongoDB connected...'))
  .catch((err) => console.error('MongoDB connection error:', err));

// ✅ Home route
app.get('/', (req, res) => {
  res.send('Hello World');
});

// ✅ Dynamic name route
app.get('/user/:name', (req, res) => {
  res.send(`Hello, ${req.params.name}!`);
});

// ✅ POST route that echoes JSON
app.post('/echo', (req, res) => {
  res.json(req.body);
});

// ✅ Route that returns all users (GET)
app.get('/users', async (req, res) => {
  const users = await User.find();
  res.json(users);
});

// ✅ Route to create a user (POST)
app.post('/users', async (req, res) => {
  const user = new User(req.body);
  await user.save();
  res.status(201).json(user);
});

// ✅ DELETE route (Admin only)
app.delete('/users/:id', async (req, res) => {
  const role = req.headers['role']; // Simulating role from request header

  if (role !== 'Admin') {
    return res.status(403).json({ message: 'Access denied: Admins only' });
  }

  const deletedUser = await User.findByIdAndDelete(req.params.id);
  if (!deletedUser) return res.status(404).json({ message: 'User not found' });

  res.json({ message: 'User deleted successfully' });
});

// ✅ 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
