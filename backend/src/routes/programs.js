/**
 * Programs route — backed by SharePoint Excel (TblPrograms)
 */
const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { authenticate } = require('../middleware/auth');
const db = require('../services/excelDb');

const router = express.Router();

// GET /api/programs  (public — needed for verify page)
router.get('/', async (req, res, next) => {
  try {
    const { active } = req.query;
    let rows = await db.readTable('TblPrograms');
    if (active === 'true')  rows = rows.filter(p => p.active === true || p.active === 'true' || p.active === 1);
    if (active === 'false') rows = rows.filter(p => !p.active || p.active === 'false' || p.active === 0);
    rows = rows.sort((a, b) => (a.program_name || '').localeCompare(b.program_name || ''));
    res.json(rows);
  } catch (err) { next(err); }
});

// GET /api/programs/:id
router.get('/:id', async (req, res, next) => {
  try {
    const row = await db.findOne('TblPrograms', 'id', req.params.id);
    if (!row) return res.status(404).json({ error: 'Program not found' });
    res.json(row);
  } catch (err) { next(err); }
});

// POST /api/programs  (auth required)
router.post('/', authenticate, async (req, res, next) => {
  try {
    const { program_name, description, duration_hours } = req.body;
    if (!program_name?.trim()) return res.status(400).json({ error: 'program_name is required' });

    const row = {
      id:             uuidv4(),
      program_name:   program_name.trim(),
      description:    description?.trim() || null,
      duration_hours: parseInt(duration_hours) || 8,
      active:         true,
      created_at:     new Date().toISOString(),
    };

    await db.appendRow('TblPrograms', row);
    res.status(201).json(row);
  } catch (err) { next(err); }
});

// PATCH /api/programs/:id  (auth required)
router.patch('/:id', authenticate, async (req, res, next) => {
  try {
    const existing = await db.findOne('TblPrograms', 'id', req.params.id);
    if (!existing) return res.status(404).json({ error: 'Program not found' });

    const { program_name, description, duration_hours, active } = req.body;
    const updates = {};
    if (program_name   !== undefined) updates.program_name   = program_name.trim();
    if (description    !== undefined) updates.description    = description?.trim() || null;
    if (duration_hours !== undefined) updates.duration_hours = parseInt(duration_hours) || existing.duration_hours;
    if (active         !== undefined) updates.active         = active;

    if (Object.keys(updates).length === 0) return res.status(400).json({ error: 'No fields to update' });

    await db.updateRow('TblPrograms', req.params.id, updates);
    res.json({ ...existing, ...updates });
  } catch (err) { next(err); }
});

module.exports = router;
