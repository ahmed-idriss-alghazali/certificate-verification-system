/**
 * Certificates route — reads/writes TblCertificates in SharePoint Excel
 *
 * Excel columns: certificate_id | employee_name | program_name | issue_date | trainer_name
 */
const express = require('express');
const { authenticate } = require('../middleware/auth');
const db  = require('../services/excelDb');
const qr  = require('../services/qrService');
const pdf = require('../services/pdfService');

const router = express.Router();
router.use(authenticate);

// ── GET /api/certificates ─────────────────────────────────────────────────
router.get('/', async (req, res, next) => {
  try {
    const { search, page = 1, limit = 20 } = req.query;
    let rows = await db.readAll();

    if (search) {
      const s = search.toLowerCase();
      rows = rows.filter(r =>
        (r.certificate_id  || '').toLowerCase().includes(s) ||
        (r.employee_name   || '').toLowerCase().includes(s) ||
        (r.program_name    || '').toLowerCase().includes(s) ||
        (r.trainer_name    || '').toLowerCase().includes(s)
      );
    }

    // Sort newest first by issue_date (handles any date format from Excel)
    rows = rows.sort((a, b) => {
      const da = new Date(a.issue_date || 0).getTime() || 0
      const db = new Date(b.issue_date || 0).getTime() || 0
      return db - da
    });

    res.json(db.paginate(rows, page, limit));
  } catch (err) { next(err); }
});

// ── GET /api/certificates/:certId ─────────────────────────────────────────
router.get('/:certId', async (req, res, next) => {
  try {
    const row = await db.findById(req.params.certId);
    if (!row) return res.status(404).json({ error: 'Certificate not found' });
    res.json(row);
  } catch (err) { next(err); }
});

// ── POST /api/certificates ────────────────────────────────────────────────
router.post('/', async (req, res, next) => {
  try {
    const { certificate_id, employee_name, program_name, issue_date, trainer_name } = req.body;

    if (!certificate_id?.trim()) return res.status(400).json({ error: 'certificate_id is required' });
    if (!employee_name?.trim())  return res.status(400).json({ error: 'employee_name is required' });
    if (!program_name?.trim())   return res.status(400).json({ error: 'program_name is required' });
    if (!issue_date?.trim())     return res.status(400).json({ error: 'issue_date is required' });

    const finalId = certificate_id.trim();

    // Check duplicate
    const dup = await db.findById(finalId);
    if (dup) return res.status(400).json({ error: `Certificate ID "${finalId}" already exists` });

    const row = {
      certificate_id: finalId,
      employee_name:  employee_name.trim(),
      program_name:   program_name.trim(),
      issue_date:     issue_date.trim(),
      trainer_name:   trainer_name?.trim() || null,
    };

    await db.appendRow(row);
    res.status(201).json(row);
  } catch (err) { next(err); }
});

// ── PATCH /api/certificates/:certId ──────────────────────────────────────
router.patch('/:certId', async (req, res, next) => {
  try {
    const existing = await db.findById(req.params.certId);
    if (!existing) return res.status(404).json({ error: 'Certificate not found' });

    const { employee_name, program_name, issue_date, trainer_name } = req.body;
    const updates = {};
    if (employee_name !== undefined) updates.employee_name = employee_name?.trim() || null;
    if (program_name  !== undefined) updates.program_name  = program_name?.trim()  || null;
    if (issue_date    !== undefined) updates.issue_date    = issue_date?.trim()     || null;
    if (trainer_name  !== undefined) updates.trainer_name  = trainer_name?.trim()   || null;

    if (!Object.keys(updates).length) return res.status(400).json({ error: 'No fields to update' });

    await db.updateById(req.params.certId, updates);
    res.json({ ...existing, ...updates });
  } catch (err) { next(err); }
});

// ── DELETE /api/certificates/:certId ─────────────────────────────────────
router.delete('/:certId', async (req, res, next) => {
  try {
    await db.deleteById(req.params.certId);
    res.json({ message: 'Certificate deleted' });
  } catch (err) { next(err); }
});

// ── GET /api/certificates/:certId/pdf ────────────────────────────────────
router.get('/:certId/pdf', async (req, res, next) => {
  try {
    const row = await db.findById(req.params.certId);
    if (!row) return res.status(404).json({ error: 'Certificate not found' });

    const buf = await pdf.generateCertificatePDF(row);
    res.set({
      'Content-Type':        'application/pdf',
      'Content-Disposition': `attachment; filename="Certificate-${row.certificate_id}.pdf"`,
      'Content-Length':      buf.length,
    });
    res.send(buf);
  } catch (err) { next(err); }
});



module.exports = router;
