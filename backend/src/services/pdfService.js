/**
 * Certificate PDF Generator — v5
 * ───────────────────────────────
 * Uses exact pixel coordinates defined in POSITIONS below.
 * Template PNG is used at its NATIVE size — no stretching, no resizing.
 * Text and QR code are overlaid at the exact positions specified below.
 *
 * ── POSITION CONFIG (edit here to reposition fields) ────────────────────
 */

const PDFDocument = require('pdfkit');
const QRCode      = require('qrcode');
const sharp       = require('sharp');
const path        = require('path');
const fs          = require('fs');

const TEMPLATE_PATH = path.join(__dirname, '../assets/certificate_template.png');
const VERIFY_BASE   = process.env.VERIFY_BASE_URL || 'https://verify.example.com/certificate';
const ORG_AUTHORITY = process.env.ORG_AUTHORITY || 'Certificate Authority';
const ORG_NAME      = process.env.ORG_NAME || 'Certificate Verification System';

// ── EXACT POSITIONS (pixels on the original template PNG) ─────────────────
// x for name/program = horizontal CENTER of the text block
// x for qrCode/certificateNumber = LEFT edge
const POSITIONS = {
  name: {
    x:        950,   // center-x of text
    y:        520,   // top-y of text
    fontSize: 42,
    font:     'Helvetica-Bold',
    color:    '#111527',
    align:    'center',
    width:    800,   // box width centered on x → box starts at x - width/2
  },
  program: {
    x:        950,
    y:        650,
    fontSize: 28,
    font:     'Helvetica-Bold',
    color:    '#111527',
    align:    'center',
    width:    700,
  },
  certificateNumber: {
    x:        450,   // left edge
    y:        980,
    fontSize: 18,
    font:     'Helvetica-Bold',
    color:    '#111527',
    align:    'left',
    width:    400,
  },
  qrCode: {
    x:      1550,   // left edge
    y:       850,
    width:   180,
    height:  180,
  },
};

/** Format date as "14 JANUARY 2026" */
function fmtDate(str) {
  if (!str) return '';
  const d = new Date(str);
  if (isNaN(d)) return String(str);
  return d.toLocaleDateString('en-GB', {
    day: '2-digit', month: 'long', year: 'numeric',
  }).toUpperCase();
}

/** Generate certificate PDF and return as Buffer */
async function generateCertificatePDF(cert) {
  // ── Read template at its EXACT native size ────────────────────────────
  let PAGE_W = 1900;
  let PAGE_H = 1350;
  try {
    const meta = await sharp(TEMPLATE_PATH).metadata();
    PAGE_W = meta.width;
    PAGE_H = meta.height;
  } catch (e) {
    console.warn('[PDF] Cannot read template metadata, using default');
  }

  // ── Pre-generate QR code PNG ──────────────────────────────────────────
  const verifyUrl = `${VERIFY_BASE}/${cert.certificate_id}`;
  const qrBuffer  = await QRCode.toBuffer(verifyUrl, {
    type:   'png',
    width:  600,
    margin: 1,
    color:  { dark: '#111527', light: '#FFFFFF' },
  });

  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size:    [PAGE_W, PAGE_H],
        margins: { top: 0, left: 0, right: 0, bottom: 0 },
        info: {
          Title:    `Certificate — ${cert.employee_name ?? ''}`,
          Author:   ORG_AUTHORITY,
          Subject:  cert.program_name ?? '',
          Keywords: cert.certificate_id ?? '',
          Creator:  ORG_NAME,
        },
      });

      const chunks = [];
      doc.on('data',  c  => chunks.push(c));
      doc.on('end',   () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      // ── 1. Template at native size ──────────────────────────────────────
      if (fs.existsSync(TEMPLATE_PATH)) {
        doc.image(TEMPLATE_PATH, 0, 0, { width: PAGE_W, height: PAGE_H });
      } else {
        console.warn('[PDF] Template not found');
        doc.rect(0, 0, PAGE_W, PAGE_H).fill('#FFFFFF');
      }

      // ── 2. Participant Name ─────────────────────────────────────────────
      {
        const p = POSITIONS.name;
        const boxX = p.x - p.width / 2;
        const eraseH = Math.ceil(p.fontSize * 1.5);
        // Erase placeholder
        doc.rect(boxX, p.y - 4, p.width, eraseH).fill('#FFFFFF');
        // Write real value
        doc
          .font(p.font)
          .fontSize(p.fontSize)
          .fillColor(p.color)
          .text(
            (cert.employee_name ?? cert.trainee_name ?? '').toUpperCase(),
            boxX, p.y,
            { width: p.width, align: p.align, lineBreak: false }
          );
      }

      // ── 3. Program Name ─────────────────────────────────────────────────
      {
        const p = POSITIONS.program;
        const boxX = p.x - p.width / 2;
        const eraseH = Math.ceil(p.fontSize * 1.5);
        doc.rect(boxX, p.y - 4, p.width, eraseH).fill('#FFFFFF');
        doc
          .font(p.font)
          .fontSize(p.fontSize)
          .fillColor(p.color)
          .text(
            cert.program_name ?? '—',
            boxX, p.y,
            { width: p.width, align: p.align, lineBreak: false }
          );
      }

      // ── 4. Certificate Number ───────────────────────────────────────────
      {
        const p = POSITIONS.certificateNumber;
        const eraseH = Math.ceil(p.fontSize * 1.5);
        doc.rect(p.x - 5, p.y - 4, p.width + 10, eraseH).fill('#FFFFFF');
        doc
          .font(p.font)
          .fontSize(p.fontSize)
          .fillColor(p.color)
          .text(
            cert.certificate_id ?? cert.certificate_number ?? '—',
            p.x, p.y,
            { width: p.width, align: p.align, lineBreak: false }
          );
      }

      // ── 5. QR Code ──────────────────────────────────────────────────────
      {
        const q = POSITIONS.qrCode;
        // Erase placeholder box
        doc.rect(q.x, q.y, q.width, q.height).fill('#FFFFFF');
        // Draw QR image
        doc.image(qrBuffer, q.x, q.y, { width: q.width, height: q.height });
      }

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
}

module.exports = { generateCertificatePDF, VERIFY_BASE };
