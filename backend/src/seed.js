require('dotenv').config();
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const db = require('./config/db');

async function seed() {
  try {
    console.log('🌱 Seeding optional SQLite database...');

    // Seed the first super admin from environment variables.
    const email    = (process.env.ADMIN_EMAIL || 'admin@example.com').toLowerCase();
    const name     = process.env.ADMIN_NAME || 'Administrator';
    const password = process.env.ADMIN_PASSWORD || 'ChangeMe123!';

    const existing = db.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.rows.length === 0) {
      const hash = await bcrypt.hash(password, 10);
      db.query(
        'INSERT INTO users (id, full_name, email, password_hash, role) VALUES (?,?,?,?,?)',
        [uuidv4(), name, email, hash, 'super_admin']
      );
      console.log(`  ✅ Super admin created: ${email}`);
    } else {
      console.log('  ℹ️  Super admin already exists, skipping.');
    }

    // Seed sample training programs.
    const programs = [
      { name: 'Workplace Safety Fundamentals',    desc: 'Core workplace safety procedures and emergency protocols.', hours: 16 },
      { name: 'Fire Safety & Emergency Response', desc: 'Fire prevention, evacuation procedures, and first aid basics.', hours: 8  },
      { name: 'Quality Management Systems',       desc: 'Quality management systems and continuous improvement.', hours: 24 },
      { name: 'Leadership & Management Skills',   desc: 'Effective leadership, team management, and communication.', hours: 32 },
      { name: 'Data Protection & Cybersecurity',  desc: 'Information security awareness and data protection basics.', hours: 12 },
    ];

    for (const prog of programs) {
      const exists = db.query('SELECT id FROM training_programs WHERE program_name = ?', [prog.name]);
      if (exists.rows.length === 0) {
        db.query(
          'INSERT INTO training_programs (id, program_name, description, duration_hours) VALUES (?,?,?,?)',
          [uuidv4(), prog.name, prog.desc, prog.hours]
        );
        console.log(`  ✅ Program: ${prog.name}`);
      }
    }

    console.log('✅ Seeding complete');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err);
    process.exit(1);
  }
}

seed();
