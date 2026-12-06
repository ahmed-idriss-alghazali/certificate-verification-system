/**
 * localDb.js — file-backed certificate store used when DEMO_MODE=true.
 *
 * It implements the same interface as excelDb.js so every route keeps working
 * without Microsoft Graph, Azure credentials or a SharePoint site:
 *
 *   readAll, findById, appendRow, updateById, deleteById, paginate, bust,
 *   getHeaders
 *
 * On first run the store is created from `seed.json`. Seed rows may contain an
 * `_issueDayOffset` number; it is converted into a real `issue_date` relative
 * to the day the store is first created, so sample data always looks recent.
 */

const fs   = require('fs')
const path = require('path')

const HEADERS = [
  'certificate_id',
  'employee_name',
  'program_name',
  'issue_date',
  'trainer_name',
]

const BACKEND_DIR = path.join(__dirname, '../..')

const resolvePath = (value, fallback) => {
  if (!value) return path.join(BACKEND_DIR, fallback)
  return path.isAbsolute(value) ? value : path.join(BACKEND_DIR, value)
}

const DATA_FILE = resolvePath(process.env.DEMO_DB_PATH, 'demo-data.json')
const SEED_FILE = resolvePath(process.env.DEMO_SEED_PATH, 'seed.json')

let _rows = null

function _todayOffset(offset) {
  const d = new Date()
  d.setUTCDate(d.getUTCDate() + Number(offset))
  return d.toISOString().slice(0, 10)
}

function _normalise(row) {
  const out = { ...row }
  if (out._issueDayOffset !== undefined) {
    out.issue_date = _todayOffset(out._issueDayOffset)
    delete out._issueDayOffset
  }
  for (const key of Object.keys(out)) {
    if (key.startsWith('_')) delete out[key]
  }
  return {
    certificate_id: String(out.certificate_id ?? '').trim(),
    employee_name:  String(out.employee_name  ?? '').trim(),
    program_name:   String(out.program_name   ?? '').trim(),
    issue_date:     String(out.issue_date     ?? '').trim(),
    trainer_name:   out.trainer_name == null ? null : String(out.trainer_name).trim(),
  }
}

function _loadSeed() {
  if (!fs.existsSync(SEED_FILE)) return []
  try {
    const raw = JSON.parse(fs.readFileSync(SEED_FILE, 'utf8'))
    const rows = Array.isArray(raw) ? raw : raw.certificates
    if (!Array.isArray(rows)) return []
    return rows.map(_normalise).filter(r => r.certificate_id)
  } catch (err) {
    console.warn(`[localDb] Could not read seed file (${SEED_FILE}):`, err.message)
    return []
  }
}

function _persist() {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true })
  fs.writeFileSync(DATA_FILE, JSON.stringify(_rows, null, 2))
}

function _ensure() {
  if (_rows) return
  if (fs.existsSync(DATA_FILE)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'))
      _rows = Array.isArray(parsed) ? parsed.map(_normalise) : []
    } catch (err) {
      console.warn(`[localDb] Could not read data file (${DATA_FILE}):`, err.message)
      _rows = []
    }
  } else {
    _rows = _loadSeed()
    _persist()
    console.log(
      `[localDb] 🧪 Demo store created at ${DATA_FILE} (${_rows.length} certificates)`
    )
  }
}

function _findIndex(certId) {
  const needle = String(certId || '').toLowerCase()
  return _rows.findIndex(
    r => String(r.certificate_id || '').toLowerCase() === needle
  )
}

async function readAll() {
  _ensure()
  // Return copies so callers cannot mutate the in-memory store by accident.
  return _rows.map(row => ({ ...row }))
}

async function findById(certId) {
  _ensure()
  const idx = _findIndex(certId)
  return idx < 0 ? null : { ..._rows[idx] }
}

async function appendRow(data) {
  _ensure()
  _rows.push(_normalise(data))
  _persist()
}

async function updateById(certId, fields) {
  _ensure()
  const idx = _findIndex(certId)
  if (idx < 0) throw new Error(`Certificate ID "${certId}" not found`)
  _rows[idx] = _normalise({ ..._rows[idx], ...fields })
  _persist()
}

async function deleteById(certId) {
  _ensure()
  const idx = _findIndex(certId)
  if (idx < 0) throw new Error(`Certificate ID "${certId}" not found`)
  _rows.splice(idx, 1)
  _persist()
}

function paginate(rows, page = 1, limit = 20) {
  const p = Math.max(1, parseInt(page) || 1)
  const l = Math.max(1, parseInt(limit) || 20)
  return {
    total: rows.length,
    page: p,
    limit: l,
    data: rows.slice((p - 1) * l, p * l),
  }
}

function bust() {
  // No cache in demo mode: reads are always served from the JSON file.
}

function getHeaders() {
  return HEADERS
}

module.exports = {
  readAll,
  findById,
  appendRow,
  updateById,
  deleteById,
  paginate,
  bust,
  getHeaders,
}
