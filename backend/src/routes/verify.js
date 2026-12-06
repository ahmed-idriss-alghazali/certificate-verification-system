/**
 * Public verify route — looks up a certificate by certificate_id
 * Returns the 5 fields shown on the verify page:
 *   certificate_id | employee_name | program_name | issue_date | trainer_name
 */
const express = require('express');
const db = require('../services/excelDb');

const router = express.Router();

router.get('/:certId', async (req, res, next) => {
  try {
    const { certId } = req.params;
    const verifiedAt  = new Date().toISOString();

    const cert = await db.findById(certId);

    if (!cert) {
      return res.json({
        found:       false,
        status:      'NOT_FOUND',
        verified_at: verifiedAt,
        message:     'No certificate found with this ID in our records.',
      });
    }

    const certTypeKey = Object.keys(cert).find(k => k.toLowerCase().replace(/[\s_-]/g, '') === 'certificatetype');
    const certificateType = certTypeKey ? cert[certTypeKey] : null;

    res.json({
      found:            true,
      status:           'VALID',
      certificate_id:   cert.certificate_id,
      employee_name:    cert.employee_name  || null,
      program_name:     cert.program_name   || null,
      issue_date:       cert.issue_date     || null,
      trainer_name:     cert.trainer_name   || null,
      certificate_type: certificateType,
      verified_at:      verifiedAt,
    });
  } catch (err) { next(err); }
});

module.exports = router;
