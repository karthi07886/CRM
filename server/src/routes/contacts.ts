import express from "express";
import mongoose from "mongoose";
import Contact from "../models/Contact.js";
import { getDatabase, saveDatabase } from '../database.js';

const router = express.Router();

const isMongoConnected = () => mongoose.connection.readyState === 1;

// Public: Submit Contact Form
router.post("/", async (req, res) => {
    const { name, email, phone, subject, message, company } = req.body;

    if (!name || !email || !phone || !message) {
        return res.status(400).json({ error: "Missing required fields" });
    }

    if (isMongoConnected()) {
        try {
            const newContact = new Contact({ name, email, phone, subject, message, company });
            await newContact.save();
            res.json({ message: "Inquiry received successfully", contact: newContact });
        } catch (error) {
            res.status(500).json({ error: "Failed to save inquiry (Mongo)" });
        }
    } else {
        try {
            const db = getDatabase();
            const stmt = db.prepare('INSERT INTO contacts (name, email, phone, subject, message, company) VALUES (?, ?, ?, ?, ?, ?)');
            stmt.run([name, email, phone, subject, message, company]);
            stmt.free();
            saveDatabase();
            res.json({ message: "Inquiry received successfully (Local Mode)" });
        } catch (error) {
            console.error('SQLite Save Error:', error);
            res.status(500).json({ error: "Failed to save inquiry locally" });
        }
    }
});

// Admin: Get all leads
router.get("/", async (req, res) => {
    if (isMongoConnected()) {
        try {
            const contacts = await Contact.find().sort({ createdAt: -1 });
            res.json(contacts);
        } catch (error) {
            res.status(500).json({ error: "Failed to fetch leads" });
        }
    } else {
        try {
            const db = getDatabase();
            const stmt = db.prepare('SELECT * FROM contacts ORDER BY created_at DESC');
            const contacts: any[] = [];
            while (stmt.step()) {
                contacts.push(stmt.getAsObject());
            }
            stmt.free();
            res.json(contacts);
        } catch (error) {
            res.status(500).json({ error: "Failed to fetch local leads" });
        }
    }
});

// Admin: Update lead status
router.patch("/:id", async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;

    if (isMongoConnected()) {
        try {
            const updated = await Contact.findByIdAndUpdate(id, { status }, { new: true });
            res.json(updated);
        } catch (error) {
            res.status(500).json({ error: "Failed to update lead" });
        }
    } else {
        try {
            const db = getDatabase();
            const stmt = db.prepare('UPDATE contacts SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?');
            stmt.run([status, id]);
            stmt.free();
            saveDatabase();
            res.json({ message: "Lead status updated locally" });
        } catch (error) {
            res.status(500).json({ error: "Failed to update local lead" });
        }
    }
});

export default router;
