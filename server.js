require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const Contact = require('./Contact');

const app = express();
const PORT = process.env.PORT || 3000;

// ── Middleware ──
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// ── MongoDB Connection ──
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('✓ Connected to MongoDB Atlas'))
    .catch((err) => {
        console.error('✗ MongoDB connection error:', err.message);
        process.exit(1);
    });

// ── Routes ──

// POST /api/contact — Save a new contact submission
app.post('/api/contact', async (req, res) => {
    try {
        const { name, company, phone, email, subject, message } = req.body;

        // Validate required fields
        if (!name || !email || !message) {
            return res.status(400).json({
                error: 'Name, email, and message are required.'
            });
        }

        const contact = await Contact.create({
            name,
            company,
            phone,
            email,
            subject,
            message
        });

        res.status(201).json({
            message: 'Thank you! Your message has been sent successfully.',
            id: contact._id
        });
    } catch (err) {
        if (err.name === 'ValidationError') {
            const messages = Object.values(err.errors).map(e => e.message);
            return res.status(400).json({ error: messages.join(', ') });
        }

        res.status(500).json({
            error: 'Something went wrong. Please try again later.'
        });
    }
});

// ── Start Server ──
app.listen(PORT, () => {
    console.log(`✓ Server running at http://localhost:${PORT}`);
});
