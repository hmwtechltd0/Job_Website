import express from 'express';
import pool from '../db';
import { authenticate, AuthRequest, requireAdmin } from '../middleware/auth';

const router = express.Router();

router.get('/', async (req, res) => {
  const result = await pool.query('SELECT * FROM jobs ORDER BY created_at DESC');
  res.json({ jobs: result.rows });
});

router.post('/', authenticate, async (req: AuthRequest, res) => {
  const { title, description, company, remote, salary } = req.body;
  const ownerId = req.user?.id;
  const result = await pool.query(
    'INSERT INTO jobs (title, description, company, remote, salary, owner_id) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *',
    [title, description, company, remote || true, salary || null, ownerId]
  );
  // notify via Socket.IO if available
  const io = req.app.get('io');
  io?.emit('job:posted', result.rows[0]);
  res.json({ job: result.rows[0] });
});

router.post('/:id/apply', authenticate, async (req: AuthRequest, res) => {
  const jobId = req.params.id;
  const applicant = req.user?.id;
  const { cover_letter } = req.body;
  const result = await pool.query(
    'INSERT INTO applications (job_id, user_id, cover_letter) VALUES ($1,$2,$3) RETURNING *',
    [jobId, applicant, cover_letter || null]
  );
  const io = req.app.get('io');
  io?.emit('application:created', { jobId, application: result.rows[0] });
  res.json({ application: result.rows[0] });
});

// Admin-only list
router.get('/admin/all', authenticate, requireAdmin, async (req, res) => {
  const jobs = await pool.query('SELECT * FROM jobs ORDER BY created_at DESC');
  res.json({ jobs: jobs.rows });
});

export default router;
