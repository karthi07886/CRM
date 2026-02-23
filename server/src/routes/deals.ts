import { Router } from 'express';
import { getDatabase, saveDatabase } from '../database.js';

const router = Router();

// Get all deals
router.get('/', (req, res) => {
    try {
        const db = getDatabase();
        const stmt = db.prepare('SELECT * FROM deals ORDER BY created_at DESC');
        const deals: any[] = [];
        while (stmt.step()) {
            deals.push(stmt.getAsObject());
        }
        stmt.free();
        res.json(deals);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch deals' });
    }
});

// Create new deal
router.post('/', (req, res) => {
    try {
        const { name, amount, status, date, owner_initials, company_id } = req.body;

        if (!name || !amount || !status || !date || !owner_initials) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        const db = getDatabase();
        const stmt = db.prepare(`
      INSERT INTO deals (name, amount, status, date, owner_initials, company_id)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

        stmt.run([name, amount, status, date, owner_initials, company_id || null]);
        stmt.free();

        // Get the last inserted ID
        const idStmt = db.prepare('SELECT last_insert_rowid() as id');
        idStmt.step();
        const result = idStmt.getAsObject();
        idStmt.free();

        // Get the created deal
        const dealStmt = db.prepare('SELECT * FROM deals WHERE id = ?');
        dealStmt.bind([result.id]);
        dealStmt.step();
        const newDeal = dealStmt.getAsObject();
        dealStmt.free();

        saveDatabase();
        res.status(201).json(newDeal);
    } catch (error) {
        res.status(500).json({ error: 'Failed to create deal' });
    }
});

export default router;
