require('dotenv').config();
const express  = require('express');
const mongoose = require('mongoose');
const path     = require('path');
const Contact  = require('./models/Contact');

const app  = express();
const PORT = process.env.PORT || 3000;

/* ─── MongoDB Connection ─────────────────────────────────────── */
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log('✅ MongoDB connected'))
  .catch((err) => console.error('❌ MongoDB connection error:', err));

/* ─── Middleware ─────────────────────────────────────────────── */
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/* ─── Static Files ───────────────────────────────────────────── */
app.use(express.static(path.join(__dirname, 'public')));

/* ─── API Routes ─────────────────────────────────────────────── */

// POST /api/contact  – save a contact message
app.post('/api/contact', async (req, res) => {
  try {
    const { name, email, message } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({ success: false, error: 'All fields are required.' });
    }
    const doc = await Contact.create({ name, email, message });
    res.status(201).json({ success: true, data: doc });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: 'Server error. Please try again.' });
  }
});

// GET /api/contacts  – retrieve all messages (admin)
app.get('/api/contacts', async (req, res) => {
  try {
    const contacts = await Contact.find().sort({ createdAt: -1 });
    res.json({ success: true, data: contacts });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Server error.' });
  }
});

/* ─── Serve Portfolio ────────────────────────────────────────── */
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

/* ─── Start Server ───────────────────────────────────────────── */
app.listen(PORT, () => {
  console.log(`🚀 Portfolio server running at http://localhost:${PORT}`);
});
