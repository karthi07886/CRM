import { Router } from 'express';
import { getDatabase, saveDatabase } from '../database.js';

const router = Router();

// Get all companies
router.get('/', (req, res) => {
  try {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM companies ORDER BY created_at DESC');
    const companies: any[] = [];
    while (stmt.step()) {
      companies.push(stmt.getAsObject());
    }
    stmt.free();
    res.json(companies);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch companies' });
  }
});

// Get company by ID
router.get('/:id', (req, res) => {
  try {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM companies WHERE id = ?');
    stmt.bind([req.params.id]);
    if (stmt.step()) {
      const company = stmt.getAsObject();
      stmt.free();
      res.json(company);
    } else {
      stmt.free();
      res.status(404).json({ error: 'Company not found' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch company' });
  }
});

// Create new company
router.post('/', (req, res) => {
  try {
    const { name, industry, website, phone, email, address } = req.body;
    
    if (!name) {
      return res.status(400).json({ error: 'Name is required' });
    }

    const db = getDatabase();
    const stmt = db.prepare(`
      INSERT INTO companies (name, industry, website, phone, email, address)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    
    stmt.run([name, industry || null, website || null, phone || null, email || null, address || null]);
    stmt.free();
    
    // Get the last inserted ID
    const idStmt = db.prepare('SELECT last_insert_rowid() as id');
    idStmt.step();
    const result = idStmt.getAsObject();
    idStmt.free();
    
    // Get the created company
    const companyStmt = db.prepare('SELECT * FROM companies WHERE id = ?');
    companyStmt.bind([result.id]);
    companyStmt.step();
    const newCompany = companyStmt.getAsObject();
    companyStmt.free();
    
    saveDatabase();
    res.status(201).json(newCompany);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create company' });
  }
});

// Update company
router.put('/:id', (req, res) => {
  try {
    const { name, industry, website, phone, email, address } = req.body;
    const db = getDatabase();
    
    // Check if company exists
    const checkStmt = db.prepare('SELECT * FROM companies WHERE id = ?');
    checkStmt.bind([req.params.id]);
    if (!checkStmt.step()) {
      checkStmt.free();
      return res.status(404).json({ error: 'Company not found' });
    }
    checkStmt.free();

    const stmt = db.prepare(`
      UPDATE companies 
      SET name = ?, industry = ?, website = ?, phone = ?, email = ?, address = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `);
    
    stmt.run([name, industry || null, website || null, phone || null, email || null, address || null, req.params.id]);
    stmt.free();
    
    // Get the updated company
    const companyStmt = db.prepare('SELECT * FROM companies WHERE id = ?');
    companyStmt.bind([req.params.id]);
    companyStmt.step();
    const updatedCompany = companyStmt.getAsObject();
    companyStmt.free();
    
    saveDatabase();
    res.json(updatedCompany);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update company' });
  }
});

// Delete company
router.delete('/:id', (req, res) => {
  try {
    const db = getDatabase();
    
    // Check if company exists
    const checkStmt = db.prepare('SELECT * FROM companies WHERE id = ?');
    checkStmt.bind([req.params.id]);
    if (!checkStmt.step()) {
      checkStmt.free();
      return res.status(404).json({ error: 'Company not found' });
    }
    checkStmt.free();

    db.run('DELETE FROM companies WHERE id = ?', [req.params.id]);
    saveDatabase();
    res.json({ message: 'Company deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete company' });
  }
});

export default router;
