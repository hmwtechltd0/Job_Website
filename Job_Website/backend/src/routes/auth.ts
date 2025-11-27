import express from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import pool from '../db';

const router = express.Router();

router.post('/register', async (req, res) => {
  const { email, password, name } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'email + password required' });
  const hashed = await bcrypt.hash(password, 10);
  const result = await pool.query(
    'INSERT INTO users (email, password_hash, name) VALUES ($1,$2,$3) RETURNING id,email,name,is_admin',
    [email, hashed, name || null]
  );
  const user = result.rows[0];
  res.json({ user });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'email + password required' });
  const result = await pool.query('SELECT id,email,password_hash,is_admin,name FROM users WHERE email=$1', [email]);
  const user = result.rows[0];
  if (!user) return res.status(401).json({ error: 'invalid credentials' });
  const ok = await bcrypt.compare(password, user.password_hash || '');
  if (!ok) return res.status(401).json({ error: 'invalid credentials' });
  const secret = process.env.JWT_SECRET || 'dev_secret';
  const token = jwt.sign({ id: user.id, email: user.email, is_admin: user.is_admin }, secret, { expiresIn: '7d' });
  res.json({ token, user: { id: user.id, email: user.email, name: user.name, is_admin: user.is_admin } });
});

router.get('/me', async (req, res) => {
  const auth = req.headers.authorization;
  if (!auth) return res.status(200).json({ user: null });
  const token = auth.split(' ')[1];
  try {
    const secret = process.env.JWT_SECRET || 'dev_secret';
    const payload: any = jwt.verify(token, secret);
    const result = await pool.query('SELECT id,email,name,is_admin FROM users WHERE id=$1', [payload.id]);
    return res.json({ user: result.rows[0] });
  } catch (err) {
    return res.status(200).json({ user: null });
  }
});

export default router;
