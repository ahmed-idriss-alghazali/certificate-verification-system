const QRCode = require('qrcode');

const VERIFY_BASE_URL = (process.env.VERIFY_BASE_URL || 'https://verify.example.com').replace(/\/+$/, '');

/**
 * Get the public verification URL for a certificate number
 */
function getVerificationUrl(certificateNumber) {
  return `${VERIFY_BASE_URL}/certificate/${certificateNumber}`;
}

/**
 * Generate QR code as a PNG Buffer (for embedding in PDFs)
 */
async function generateQRBuffer(certificateNumber) {
  const url = getVerificationUrl(certificateNumber);
  return await QRCode.toBuffer(url, {
    type: 'png',
    width: 200,
    margin: 2,
    color: { dark: '#2e1065', light: '#ffffff' },
    errorCorrectionLevel: 'M',
  });
}

/**
 * Generate QR code as a base64 Data URL (for API responses and display)
 */
async function generateQRDataUrl(certificateNumber) {
  const url = getVerificationUrl(certificateNumber);
  return await QRCode.toDataURL(url, {
    type: 'image/png',
    width: 300,
    margin: 2,
    color: { dark: '#2e1065', light: '#ffffff' },
    errorCorrectionLevel: 'M',
  });
}

module.exports = { getVerificationUrl, generateQRBuffer, generateQRDataUrl };
