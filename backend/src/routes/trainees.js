/**
 * Trainees route — backed by SharePoint Excel (TblTrainees)
 */
const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { authenticate } = require('../middleware/auth');
const db = require('../services/excelDb');

const router = express.Router();
router.use(authenticate);

// GET /api/trainees
router.get('/', async (req, res, next) => {
  try {
    const { search, page = 1, limit = 50 } = req.query;
    let rows = await db.readTable('TblTrainees');

    if (search) {
      const s = search.toLowerCase();
      rows = rows.filter(t =>
        (t.full_name          || '').toLowerCase().includes(s) ||
        (t.employee_id        || '').toLowerCase().includes(s) ||
        (t.national_id        || '').toLowerCase().includes(s) ||
        (t.email              || '').toLowerCase().includes(s) ||
        (t.department         || '').toLowerCase().includes(s) ||
        (t.certificate_number || '').toLowerCase().includes(s)
      );
    }

    // Sort newest first
    rows = rows.sort((a, b) => (b.created_at || '').localeCompare(a.created_at || ''));
    res.json(db.paginate(rows, page, limit));
  } catch (err) { next(err); }
});

// GET /api/trainees/:id
router.get('/:id', async (req, res, next) => {
  try {
    const row = await db.findOne('TblTrainees', 'id', req.params.id);
    if (!row) return res.status(404).json({ error: 'Trainee not found' });
    res.json(row);
  } catch (err) { next(err); }
});

// POST /api/trainees
router.post('/', async (req, res, next) => {
  try {
    const { full_name, employee_id, national_id, email, department, certificate_number } = req.body;
    if (!full_name?.trim()) return res.status(400).json({ error: 'full_name is required' });

    // Duplicate certificate_number check
    if (certificate_number?.trim()) {
      const dup = await db.findOne('TblTrainees', 'certificate_number', certificate_number.trim());
      if (dup) return res.status(400).json({ error: `Certificate number "${certificate_number.trim()}" is already assigned to another trainee` });
    }

    const row = {
      id:                 uuidv4(),
      full_name:          full_name.trim(),
      employee_id:        employee_id?.trim()       || null,
      national_id:        national_id?.trim()       || null,
      email:              email?.toLowerCase().trim() || null,
      department:         department?.trim()         || null,
      certificate_number: certificate_number?.trim() || null,
      created_at:         new Date().toISOString(),
    };

    await db.appendRow('TblTrainees', row);
    res.status(201).json(row);
  } catch (err) { next(err); }
});

// PATCH /api/trainees/:id
router.patch('/:id', async (req, res, next) => {
  try {
    const existing = await db.findOne('TblTrainees', 'id', req.params.id);
    if (!existing) return res.status(404).json({ error: 'Trainee not found' });

    const { full_name, employee_id, national_id, email, department, certificate_number } = req.body;

    // Duplicate certificate_number check (excluding self)
    if (certificate_number?.trim()) {
      const dup = await db.findOne('TblTrainees', 'certificate_number', certificate_number.trim());
      if (dup && dup.id !== req.params.id)
        return res.status(400).json({ error: `Certificate number "${certificate_number.trim()}" is already assigned to another trainee` });
    }

    const updates = {};
    if (full_name !== undefined)          updates.full_name          = full_name.trim();
    if (employee_id !== undefined)        updates.employee_id        = employee_id?.trim() || null;
    if (national_id !== undefined)        updates.national_id        = national_id?.trim() || null;
    if (email !== undefined)              updates.email              = email?.toLowerCase().trim() || null;
    if (department !== undefined)         updates.department         = department?.trim() || null;
    if (certificate_number !== undefined) updates.certificate_number = certificate_number?.trim() || null;

    if (Object.keys(updates).length === 0) return res.status(400).json({ error: 'No fields to update' });

    await db.updateRow('TblTrainees', req.params.id, updates);
    res.json({ ...existing, ...updates });
  } catch (err) { next(err); }
});

module.exports = router;
