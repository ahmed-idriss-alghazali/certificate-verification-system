const crypto = require('crypto');

/**
 * Generates a SHA-256 hash for a certificate.
 * Hash input: certificateNumber + traineeName + issueDate
 * @param {string} certificateNumber
 * @param {string} traineeName
 * @param {string} issueDate  — ISO date string, e.g. "2026-01-15"
 * @returns {string} hex hash
 */
function generateCertificateHash(certificateNumber, traineeName, issueDate) {
  const raw = `${certificateNumber}|${traineeName.trim()}|${issueDate}`;
  return crypto.createHash('sha256').update(raw, 'utf8').digest('hex');
}

/**
 * Verifies a certificate hash.
 */
function verifyCertificateHash(hash, certificateNumber, traineeName, issueDate) {
  const expected = generateCertificateHash(certificateNumber, traineeName, issueDate);
  return hash === expected;
}

module.exports = { generateCertificateHash, verifyCertificateHash };
