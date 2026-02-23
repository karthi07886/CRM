import initSqlJs, { Database as SqlJsDatabase } from 'sql.js';
import fs from 'fs';
import path from 'path';

let db: SqlJsDatabase | null = null;

const dbPath = path.resolve(process.cwd(), 'server/data/insight360.db');

export async function initDatabase(): Promise<SqlJsDatabase> {
  if (db) return db;

  const SQL = await initSqlJs();

  // Load existing database if it exists
  if (fs.existsSync(dbPath)) {
    const fileBuffer = fs.readFileSync(dbPath);
    db = new SQL.Database(fileBuffer);
  } else {
    // Create new database
    db = new SQL.Database();
  }

  // Initialize tables
  db.run(`
    CREATE TABLE IF NOT EXISTS companies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      industry TEXT,
      website TEXT,
      phone TEXT,
      email TEXT,
      address TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS deals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      amount REAL NOT NULL,
      status TEXT NOT NULL,
      date TEXT NOT NULL,
      owner_initials TEXT NOT NULL,
      company_id INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (company_id) REFERENCES companies(id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      phone TEXT,
      role TEXT DEFAULT 'sales',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS password_reset_tokens (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      token TEXT NOT NULL UNIQUE,
      expires_at DATETIME NOT NULL,
      used_at DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  // Create indices for password_reset_tokens for better performance
  try {
    db.run("CREATE INDEX IF NOT EXISTS idx_password_reset_tokens_user_id ON password_reset_tokens(user_id)");
  } catch (e) { }
  
  try {
    db.run("CREATE INDEX IF NOT EXISTS idx_password_reset_tokens_token ON password_reset_tokens(token)");
  } catch (e) { }

  db.run(`
    CREATE TABLE IF NOT EXISTS contacts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      subject TEXT,
      message TEXT NOT NULL,
      company TEXT,
      status TEXT DEFAULT 'new',
      assigned_to INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (assigned_to) REFERENCES users(id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS applications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,

      -- Section 1: Applicant Profile & Eligibility
      solution_title TEXT NOT NULL,
      category TEXT NOT NULL,
      website_url TEXT,
      team_composition TEXT NOT NULL,
      implementation_readiness TEXT NOT NULL,

      -- Section 2: Technical Description & Innovation
      mechanism_of_action TEXT NOT NULL,
      novelty_description TEXT NOT NULL,
      target_pollutants TEXT,
      waste_type TEXT,
      deployment_status TEXT NOT NULL,

      -- Section 3: Impact Verification Strategy
      baseline_plan TEXT NOT NULL,
      control_strategy TEXT NOT NULL,
      deployment_mapping_file TEXT,

      -- Section 4: Feasibility & Economic Viability
      total_cost_of_ownership TEXT NOT NULL,
      unit_cost_of_impact TEXT NOT NULL,
      regulatory_compliance TEXT NOT NULL,
      scalability TEXT NOT NULL,
      policy_alignment TEXT NOT NULL,
      financials_file TEXT,
      business_plan_file TEXT,

      -- Section 5: Community & Secondary Impacts
      community_engagement TEXT,
      social_livelihood_benefits TEXT,

      -- Section 6: Prior Awards, Funding & Recognition
      prior_awards TEXT,
      funding_received TEXT,
      recognitions TEXT,
      supporting_documents_file TEXT,

      -- Internal tracking
      status TEXT DEFAULT 'submitted',
      review_notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Migrations: add new columns to applications table if they don't exist (for older DBs)
  try {
    db.run("ALTER TABLE applications ADD COLUMN deployment_mapping_file TEXT");
    console.log("Migration: Added deployment_mapping_file column to applications table");
  } catch (e) { }
  try {
    db.run("ALTER TABLE applications ADD COLUMN financials_file TEXT");
    console.log("Migration: Added financials_file column to applications table");
  } catch (e) { }
  try {
    db.run("ALTER TABLE applications ADD COLUMN business_plan_file TEXT");
    console.log("Migration: Added business_plan_file column to applications table");
  } catch (e) { }
  try {
    db.run("ALTER TABLE applications ADD COLUMN supporting_documents_file TEXT");
    console.log("Migration: Added supporting_documents_file column to applications table");
  } catch (e) { }
  try {
    db.run("ALTER TABLE applications ADD COLUMN prior_awards TEXT");
    console.log("Migration: Added prior_awards column to applications table");
  } catch (e) { }
  try {
    db.run("ALTER TABLE applications ADD COLUMN funding_received TEXT");
    console.log("Migration: Added funding_received column to applications table");
  } catch (e) { }
  try {
    db.run("ALTER TABLE applications ADD COLUMN recognitions TEXT");
    console.log("Migration: Added recognitions column to applications table");
  } catch (e) { }
  try {
    db.run("ALTER TABLE applications ADD COLUMN social_livelihood_benefits TEXT");
    console.log("Migration: Added social_livelihood_benefits column to applications table");
  } catch (e) { }
  try {
    db.run("ALTER TABLE applications ADD COLUMN community_engagement TEXT");
    console.log("Migration: Added community_engagement column to applications table");
  } catch (e) { }
  try {
    db.run("ALTER TABLE applications ADD COLUMN status TEXT DEFAULT 'submitted'");
    console.log("Migration: Added status column to applications table");
  } catch (e) { }
  try {
    db.run("ALTER TABLE applications ADD COLUMN review_notes TEXT");
    console.log("Migration: Added review_notes column to applications table");
  } catch (e) { }

  // Migration: Add role column if it doesn't exist
  try {
    db.run("ALTER TABLE users ADD COLUMN role TEXT DEFAULT 'sales'");
  } catch (e) { }

  // Migration: Add phone column if it doesn't exist (for existing databases)
  try {
    db.run("ALTER TABLE users ADD COLUMN phone TEXT");
    console.log("Migration: Added phone column to users table");
  } catch (e) {
    // Column likely already exists, ignore error
  }

  // Migration: Create password_reset_tokens table if it doesn't exist (for existing databases)
  try {
    db.run(`
      CREATE TABLE IF NOT EXISTS password_reset_tokens (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        token TEXT NOT NULL UNIQUE,
        expires_at DATETIME NOT NULL,
        used_at DATETIME,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);
    console.log("Migration: Created password_reset_tokens table");
  } catch (e) {
    // Table likely already exists, ignore error
  }

  // Create indices for password_reset_tokens if they don't exist
  try {
    db.run("CREATE INDEX IF NOT EXISTS idx_password_reset_tokens_user_id ON password_reset_tokens(user_id)");
  } catch (e) { }
  
  try {
    db.run("CREATE INDEX IF NOT EXISTS idx_password_reset_tokens_token ON password_reset_tokens(token)");
  } catch (e) { }

  // Save to file
  saveDatabase();

  return db;
}

export function saveDatabase(): void {
  if (!db) return;

  const data = db.export();
  const buffer = Buffer.from(data);

  // Ensure directory exists
  const dir = path.dirname(dbPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  fs.writeFileSync(dbPath, buffer);
}

export function getDatabase(): SqlJsDatabase {
  if (!db) {
    throw new Error('Database not initialized. Call initDatabase() first.');
  }
  return db;
}

export default db;
