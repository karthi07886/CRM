import { initDatabase, getDatabase, saveDatabase } from './database.js';

async function seed() {
    await initDatabase();
    const db = getDatabase();

    const companies = [
        ['TechNova Solutions', 'Software', 'technova.ai', '+1-555-0101', 'contact@technova.ai', 'San Francisco, CA'],
        ['GreenStride Logistics', 'Transport', 'greenstride.com', '+1-555-0102', 'ops@greenstride.com', 'Chicago, IL']
    ];

    const stmt = db.prepare(`
    INSERT INTO companies (name, industry, website, phone, email, address)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

    for (const company of companies) {
        stmt.run(company);
    }
    stmt.free();

    saveDatabase();
    console.log('✅ Seeded 2 companies successfully');
}

seed().catch(console.error);
