import express from 'express';
import pool from '../db';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = express.Router();

router.get('/users', authenticate, requireAdmin, async (req, res) => {
  const r = await pool.query('SELECT id, email, name, is_admin, created_at FROM users ORDER BY created_at DESC');
  res.json({ users: r.rows });
});

router.delete('/users/:id', authenticate, requireAdmin, async (req, res) => {
  const id = req.params.id;
  await pool.query('DELETE FROM users WHERE id=$1', [id]);
  res.json({ ok: true });
});

router.get('/payments', authenticate, requireAdmin, async (req, res) => {
  const r = await pool.query(`SELECT p.id, p.user_id, p.stripe_session_id, p.amount_cents, p.currency, p.status, p.created_at, u.email FROM payments p LEFT JOIN users u ON u.id = p.user_id ORDER BY p.created_at DESC`);
  res.json({ payments: r.rows });
});

export default router;
