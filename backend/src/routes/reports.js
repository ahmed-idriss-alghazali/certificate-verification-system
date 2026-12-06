/**
 * Reports — simple stats from TblCertificates
 */
const express = require('express');
const { authenticate } = require('../middleware/auth');
const db = require('../services/excelDb');

const router = express.Router();
router.use(authenticate);

router.get('/statistics', async (req, res, next) => {
  try {
    const all = await db.readAll();
    const now = new Date();

    const issuedThisMonth = all.filter(c => {
      const d = new Date(c.issue_date);
      return !isNaN(d) && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    }).length;

    // Top programs
    const progCount = {};
    all.forEach(c => {
      if (c.program_name) progCount[c.program_name] = (progCount[c.program_name] || 0) + 1;
    });
    const top_programs = Object.entries(progCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([program_name, cert_count]) => ({ program_name, cert_count: String(cert_count) }));

    // Monthly trend (last 6 months)
    const monthCounts = {};
    all.forEach(c => {
      const d = new Date(c.issue_date);
      if (isNaN(d)) return;
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      monthCounts[key] = (monthCounts[key] || 0) + 1;
    });
    const monthly_trend = Object.entries(monthCounts)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .slice(-6)
      .map(([month, count]) => ({ month, count: String(count) }));

    res.json({
      total_certificates:   all.length,
      issued_this_month:    issuedThisMonth,
      valid:                all.length, // all rows in Excel = valid
      revoked:              0,
      expired:              0,
      suspended:            0,
      top_programs,
      monthly_trend,
      recent_verifications: [],
    });
  } catch (err) { next(err); }
});

router.get('/issued', async (req, res, next) => {
  try {
    const { from, to } = req.query;
    let data = await db.readAll();
    if (from) data = data.filter(c => (c.issue_date || '') >= from);
    if (to)   data = data.filter(c => (c.issue_date || '') <= to);
    res.json({ total: data.length, data });
  } catch (err) { next(err); }
});

module.exports = router;
