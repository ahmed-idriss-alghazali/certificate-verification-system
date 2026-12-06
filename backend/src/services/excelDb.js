/**
 * excelDb.js — SharePoint Excel as the sole database
 * ────────────────────────────────────────────────────
 * One Excel file, one sheet, one Table: TblCertificates
 *
 * Reads/writes via Microsoft Graph API with 15-second in-memory cache.
 * Adapts to whichever columns exist in the Excel table.
 */

// ── Demo mode ─────────────────────────────────────────────────────────────
// When DEMO_MODE=true the whole application runs against a local JSON file
// (localDb.js) instead of SharePoint. No Azure credentials are required.
if (String(process.env.DEMO_MODE).toLowerCase() === 'true') {
  module.exports = require('./localDb');
  return;
}

const { graphRequest } = require('./graphClient');

const SITE_URL  = process.env.SHAREPOINT_SITE_URL;
const FILE_PATH = process.env.EXCEL_FILE_PATH;
const TABLE     = 'TblCertificates';

// ── In-memory cache disabled — always reads live from SharePoint ─────────
let _cache   = null;
let _cacheTs = 0;
const CACHE_TTL = 0;   // 0 = no cache, reads live on every request

function _bust() { _cache = null; _cacheTs = 0; }

// ── File info (resolved once per process start) ───────────────────────────
let _driveId = null;
let _itemId  = null;
let _headers = null;   // actual column names from the Excel table

async function _init() {
  if (_driveId && _itemId) return;

  if (!SITE_URL || !FILE_PATH) {
    throw new Error('Missing SHAREPOINT_SITE_URL or EXCEL_FILE_PATH in .env');
  }

  // Resolve site
  const url  = new URL(SITE_URL);
  const site = await graphRequest('GET', `/sites/${url.hostname}:${url.pathname}`);

  // Get document library
  const drives = await graphRequest('GET', `/sites/${site.id}/drives`);
  const drive  = drives.value.find(d => d.name === 'Documents') || drives.value[0];
  _driveId     = drive.id;

  // Navigate folder tree (handles [brackets] and spaces in folder names)
  const segments = FILE_PATH.split('/').filter(Boolean).slice(1); // skip "Shared Documents"
  let currentId  = 'root';
  for (const seg of segments) {
    const children = await graphRequest('GET', `/drives/${_driveId}/items/${currentId}/children`);
    const found    = children.value.find(i => i.name.toLowerCase() === seg.toLowerCase());
    if (!found) {
      throw new Error(
        `SharePoint path not found: "${seg}"\nAvailable: ${children.value.map(v => v.name).join(', ')}`
      );
    }
    currentId = found.id;
  }
  _itemId = currentId;

  // Read the actual column headers from the Excel table
  const hdr = await graphRequest('GET', `${_base()}/headerRowRange?$select=values`);
  _headers  = hdr.values[0];

  console.log(`[excelDb] ✅ Connected to CertificatesDB.xlsx`);
  console.log(`[excelDb] Columns: [${_headers.join(', ')}]`);

  // Warn if certificate_id column is missing
  if (!_headers.includes('certificate_id')) {
    console.warn('[excelDb] ⚠️  No "certificate_id" column found — will use row index for lookups');
  }
}

function _base() {
  return `/drives/${_driveId}/items/${_itemId}/workbook/tables/${TABLE}`;
}

// ── Map a raw row (values array) → object using actual headers ────────────
function _toObj(row, idx) {
  const obj = { _rowIndex: idx };
  _headers.forEach((h, i) => {
    let val = row.values[0][i] ?? null;
    if (val === true)  val = 'TRUE';
    if (val === false) val = 'FALSE';
    obj[h] = val;
  });
  // If no certificate_id column, synthesise one from row index
  if (!obj.certificate_id) obj.certificate_id = obj['certificate_id'] || null;
  return obj;
}

// ── Read all rows → array of objects ─────────────────────────────────────
async function readAll() {
  const now = Date.now();
  if (_cache && now - _cacheTs < CACHE_TTL) return _cache;

  await _init();

  const res  = await graphRequest('GET', `${_base()}/rows?$select=values`);
  const rows = (res.value || []).map((row, idx) => _toObj(row, idx));

  _cache   = rows;
  _cacheTs = now;
  return rows;
}

// ── Find one row by certificate_id ────────────────────────────────────────
async function findById(certId) {
  const rows = await readAll();
  return rows.find(r =>
    String(r.certificate_id || '').toLowerCase() === String(certId).toLowerCase()
  ) || null;
}

// ── Append a new row ──────────────────────────────────────────────────────
async function appendRow(data) {
  await _init();
  // Build values array matching the exact Excel column order
  const values = [_headers.map(h => data[h] ?? null)];
  await graphRequest('POST', `${_base()}/rows/add`, { values });
  _bust();
}

// ── Update a row by certificate_id ────────────────────────────────────────
async function updateById(certId, fields) {
  await _init();
  const rows = await readAll();
  const row  = rows.find(r =>
    String(r.certificate_id || '').toLowerCase() === String(certId).toLowerCase()
  );
  if (!row) throw new Error(`Certificate ID "${certId}" not found`);

  const merged = { ...row, ...fields };
  const values = [_headers.map(h => merged[h] ?? null)];
  await graphRequest('PATCH', `${_base()}/rows/itemAt(index=${row._rowIndex})`, { values });
  _bust();
}

// ── Delete a row by certificate_id ────────────────────────────────────────
async function deleteById(certId) {
  await _init();
  const rows = await readAll();
  const row  = rows.find(r =>
    String(r.certificate_id || '').toLowerCase() === String(certId).toLowerCase()
  );
  if (!row) throw new Error(`Certificate ID "${certId}" not found`);
  await graphRequest('DELETE', `${_base()}/rows/itemAt(index=${row._rowIndex})`);
  _bust();
}

// ── Simple paginator ──────────────────────────────────────────────────────
function paginate(rows, page = 1, limit = 20) {
  const p = parseInt(page), l = parseInt(limit);
  return {
    total: rows.length,
    page:  p,
    limit: l,
    data:  rows.slice((p - 1) * l, p * l),
  };
}

// ── Get actual column names (for the frontend to know what exists) ─────────
function getHeaders() { return _headers || []; }

module.exports = { readAll, findById, appendRow, updateById, deleteById, paginate, bust: _bust, getHeaders };
