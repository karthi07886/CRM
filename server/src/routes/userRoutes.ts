import express from "express";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import User from "../models/User.js";
import { getDatabase, saveDatabase } from '../database.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "insight360_super_secret_key";
const RESET_TOKEN_EXPIRY = 30 * 60 * 1000; // 30 minutes in milliseconds

const isMongoConnected = () => mongoose.connection.readyState === 1;

// Create User
router.post("/register", async (req, res) => {
  const { name, email, password, phone } = req.body;

  console.log('📝 Registration attempt:', { name, email, passwordLength: password?.length });

  if (!name || !email || !password) {
    console.log('❌ Missing required fields');
    return res.status(400).json({ error: "Name, email, and password are required" });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    console.log('🔐 Password hashed successfully');

    if (isMongoConnected()) {
      try {
        const existingUser = await User.findOne({ email });
        if (existingUser) {
          console.log('❌ MongoDB: User already exists:', email);
          return res.status(400).json({ error: "User already exists" });
        }

        const user = new User({ name, email, password: hashedPassword, phone });
        await user.save();
        console.log('✅ MongoDB: User created:', { id: user._id, email: user.email });

        const token = jwt.sign({ id: user._id, email: user.email }, JWT_SECRET, { expiresIn: '24h' });

        res.cookie('token', token, {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          maxAge: 24 * 60 * 60 * 1000 // 24 hours
        });

        return res.json({
          message: "User Registered Successfully",
          token,
          user: { id: user._id, name: user.name, email: user.email }
        });
      } catch (error) {
        console.error('❌ MongoDB registration error:', error);
        return res.status(500).json({ error: "Registration failed (Mongo)" });
      }
    } else {
      // SQLite Fallback
      try {
        const db = getDatabase();
        const checkStmt = db.prepare('SELECT * FROM users WHERE email = ?');
        checkStmt.bind([email]);
        if (checkStmt.step()) {
          checkStmt.free();
          console.log('❌ SQLite: User already exists:', email);
          return res.status(400).json({ error: "User already exists (Local)" });
        }
        checkStmt.free();

        const stmt = db.prepare('INSERT INTO users (name, email, password, phone) VALUES (?, ?, ?, ?)');
        stmt.run([name, email, hashedPassword, phone]);
        console.log('✅ SQLite: User created:', email);
        stmt.free();

        const userStmt = db.prepare('SELECT id, name, email FROM users WHERE email = ?');
        userStmt.bind([email]);
        userStmt.step();
        const newUser: any = userStmt.getAsObject();
        userStmt.free();

        const token = jwt.sign({ id: newUser.id, email: newUser.email }, JWT_SECRET, { expiresIn: '24h' });

        res.cookie('token', token, {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          maxAge: 24 * 60 * 60 * 1000
        });

        saveDatabase();
        res.json({ 
          message: "User Registered Successfully (Local Mode)", 
          token,
          user: newUser 
        });
      } catch (error) {
        console.error('❌ SQLite registration error:', error);
        res.status(500).json({ error: "Local registration failed" });
      }
    }
  } catch (error) {
    console.error('❌ Password hashing error:', error);
    res.status(500).json({ error: "Registration failed" });
  }
});

// Login User
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  console.log('🔐 Login attempt:', { email, passwordLength: password?.length });

  if (!email || !password) {
    console.log('❌ Missing email or password');
    return res.status(400).json({ error: "Email and password are required" });
  }

  if (isMongoConnected()) {
    try {
      const user: any = await User.findOne({ email });
      console.log('📊 MongoDB: User found?', !!user);
      
      if (!user) {
        console.log('❌ MongoDB: User not found with email:', email);
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const passwordMatch = await bcrypt.compare(password, user.password);
      console.log('🔑 Password match:', passwordMatch);

      if (!passwordMatch) {
        console.log('❌ MongoDB: Password mismatch for user:', email);
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const token = jwt.sign({ id: user._id, email: user.email }, JWT_SECRET, { expiresIn: '24h' });
      console.log('✅ JWT token generated for:', email);

      res.cookie('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        maxAge: 24 * 60 * 60 * 1000
      });

      res.json({ 
        message: "Login Successful", 
        token,
        user: { id: user._id, name: user.name, email: user.email } 
      });
    } catch (error) {
      console.error('❌ MongoDB login error:', error);
      res.status(500).json({ error: "Login failed (Mongo)" });
    }
  } else {
    // SQLite Fallback
    try {
      const db = getDatabase();
      const stmt = db.prepare('SELECT * FROM users WHERE email = ?');
      stmt.bind([email]);
      
      const hasRow = stmt.step();
      if (!hasRow) {
        stmt.free();
        console.log('❌ SQLite: User not found with email:', email);
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const user: any = stmt.getAsObject();
      console.log('📊 SQLite: User found:', { id: user.id, email: user.email });

      const passwordMatch = await bcrypt.compare(password, user.password);
      console.log('🔑 Password match:', passwordMatch);

      stmt.free();

      if (!passwordMatch) {
        console.log('❌ SQLite: Password mismatch for user:', email);
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '24h' });
      console.log('✅ JWT token generated for:', email);

      res.cookie('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        maxAge: 24 * 60 * 60 * 1000
      });

      res.json({
        message: "Login Successful (Local Mode)",
        token,
        user: { id: user.id, name: user.name, email: user.email }
      });
    } catch (error) {
      console.error('❌ SQLite login error:', error);
      res.status(500).json({ error: "Local login failed" });
    }
  }
});

// Get Current User (Persistence)
router.get("/me", async (req, res) => {
  const token = req.cookies.token;

  if (!token) {
    return res.status(401).json({ error: "Not authenticated" });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;

    if (isMongoConnected()) {
      const user = await User.findById(decoded.id).select("-password");
      if (!user) return res.status(404).json({ error: "User not found" });
      return res.json({ user: { id: user._id, name: user.name, email: user.email, role: user.role } });
    } else {
      const db = getDatabase();
      const stmt = db.prepare('SELECT id, name, email, role FROM users WHERE id = ?');
      stmt.bind([decoded.id]);
      if (stmt.step()) {
        const user = stmt.getAsObject();
        stmt.free();
        return res.json({ user });
      }
      stmt.free();
      return res.status(404).json({ error: "User not found" });
    }
  } catch (error) {
    return res.status(401).json({ error: "Invalid token" });
  }
});

// Logout User
router.post("/logout", (req, res) => {
  res.clearCookie('token');
  res.json({ message: "Logged out successfully" });
});

// Get Users
router.get("/", async (req, res) => {
  if (isMongoConnected()) {
    try {
      const users = await User.find({}, '-password');
      res.json(users);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch users" });
    }
  } else {
    try {
      const db = getDatabase();
      const stmt = db.prepare('SELECT id, name, email FROM users');
      const users: any[] = [];
      while (stmt.step()) {
        users.push(stmt.getAsObject());
      }
      stmt.free();
      res.json(users);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch local users" });
    }
  }
});

// Forgot Password - Generate Reset Token
router.post("/forgot-password", async (req, res) => {
  const { email } = req.body;

  console.log('🔐 Forgot password request for:', email);

  if (!email) {
    return res.status(400).json({ message: "Email is required" });
  }

  try {
    // Check if user exists
    const db = getDatabase();
    const userStmt = db.prepare('SELECT id FROM users WHERE email = ?');
    userStmt.bind([email]);
    const userExists = userStmt.step();
    let userId: number | null = null;

    if (userExists) {
      const user: any = userStmt.getAsObject();
      userId = user.id;
    }
    userStmt.free();

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    const expiresAt = new Date(Date.now() + RESET_TOKEN_EXPIRY).toISOString();

    // Save reset token to database
    if (userId) {
      const insertStmt = db.prepare(`
        INSERT INTO password_reset_tokens (user_id, token, expires_at) 
        VALUES (?, ?, ?)
      `);
      insertStmt.run([userId, hashedToken, expiresAt]);
      insertStmt.free();
      saveDatabase();

      console.log('✅ Reset token generated for user:', userId);

      // In production, this would send an email
      // For now, we'll just return the token (in real app, use Nodemailer)
      const resetLink = `${process.env.FRONTEND_URL || 'http://localhost:3001'}/reset-password?token=${resetToken}`;
      console.log('📧 Reset link would be sent:', resetLink);
    } else {
      console.log('❌ User not found:', email);
    }

    // Always return success for security (don't reveal if email exists)
    res.json({
      message: "If an account exists for this email, you will receive a password reset link.",
      success: true
    });

  } catch (error) {
    console.error('❌ Forgot password error:', error);
    res.status(500).json({ error: "Failed to process forgot password request" });
  }
});

// Validate Reset Token
router.get("/validate-reset-token", async (req, res) => {
  const { token } = req.query;

  console.log('🔍 Validating reset token...');

  if (!token || typeof token !== 'string') {
    return res.status(400).json({ valid: false, message: "Reset token is required" });
  }

  try {
    const db = getDatabase();
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
    
    const stmt = db.prepare(`
      SELECT id, user_id, expires_at, used_at 
      FROM password_reset_tokens 
      WHERE token = ?
    `);
    stmt.bind([hashedToken]);
    const tokenExists = stmt.step();

    if (!tokenExists) {
      stmt.free();
      console.log('❌ Token not found');
      return res.json({ valid: false, message: "Invalid or expired token" });
    }

    const tokenRecord: any = stmt.getAsObject();
    stmt.free();

    const expiresAt = new Date(tokenRecord.expires_at);
    const now = new Date();

    if (now > expiresAt) {
      console.log('❌ Token expired');
      return res.json({ valid: false, message: "Reset link has expired" });
    }

    if (tokenRecord.used_at) {
      console.log('❌ Token already used');
      return res.json({ valid: false, message: "This reset link has already been used" });
    }

    console.log('✅ Token valid');
    res.json({ valid: true, message: "Token is valid" });

  } catch (error) {
    console.error('❌ Token validation error:', error);
    res.status(500).json({ valid: false, error: "Failed to validate token" });
  }
});

// Reset Password with Token
router.post("/reset-password", async (req, res) => {
  const { token, newPassword, confirmPassword } = req.body;

  console.log('🔄 Password reset attempt with token...');

  if (!token || !newPassword || !confirmPassword) {
    return res.status(400).json({ error: "Token and passwords are required" });
  }

  if (newPassword !== confirmPassword) {
    return res.status(400).json({ error: "Passwords do not match" });
  }

  // Validate password strength
  const passwordRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,}$/;
  if (!passwordRegex.test(newPassword)) {
    return res.status(400).json({ 
      error: "Password must be at least 8 characters with uppercase letter, number, and special character" 
    });
  }

  try {
    const db = getDatabase();
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

    // Find and validate token
    const tokenStmt = db.prepare(`
      SELECT id, user_id, expires_at, used_at 
      FROM password_reset_tokens 
      WHERE token = ?
    `);
    tokenStmt.bind([hashedToken]);
    const tokenExists = tokenStmt.step();

    if (!tokenExists) {
      tokenStmt.free();
      console.log('❌ Token not found');
      return res.status(400).json({ error: "Invalid or expired token" });
    }

    const tokenRecord: any = tokenStmt.getAsObject();
    const tokenId = tokenRecord.id;
    const userId = tokenRecord.user_id;
    tokenStmt.free();

    const expiresAt = new Date(tokenRecord.expires_at);
    const now = new Date();

    if (now > expiresAt) {
      console.log('❌ Token expired');
      return res.status(400).json({ error: "Reset link has expired" });
    }

    if (tokenRecord.used_at) {
      console.log('❌ Token already used');
      return res.status(400).json({ error: "This reset link has already been used" });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update user password
    const updateStmt = db.prepare('UPDATE users SET password = ? WHERE id = ?');
    updateStmt.run([hashedPassword, userId]);
    updateStmt.free();

    // Mark token as used
    const markUsedStmt = db.prepare(`
      UPDATE password_reset_tokens 
      SET used_at = ? 
      WHERE id = ?
    `);
    markUsedStmt.run([new Date().toISOString(), tokenId]);
    markUsedStmt.free();

    saveDatabase();

    console.log('✅ Password reset successfully for user:', userId);
    res.json({ 
      message: "Password has been reset successfully. Please log in with your new password.",
      success: true 
    });

  } catch (error) {
    console.error('❌ Password reset error:', error);
    res.status(500).json({ error: "Failed to reset password" });
  }
});

export default router;
