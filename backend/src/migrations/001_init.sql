-- ============================================================
-- Certificate Verification — Database Migration 001: Initial Schema
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- 1. certificate_sequences (for auto-numbering)
-- ============================================================
CREATE TABLE IF NOT EXISTS certificate_sequences (
  year         INT PRIMARY KEY,
  last_seq     INT NOT NULL DEFAULT 0
);

-- ============================================================
-- 2. users
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name     VARCHAR(255) NOT NULL,
  email         VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role          VARCHAR(50)  NOT NULL CHECK (role IN ('super_admin', 'training_officer')),
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- ============================================================
-- 3. training_programs
-- ============================================================
CREATE TABLE IF NOT EXISTS training_programs (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  program_name   VARCHAR(500) NOT NULL,
  description    TEXT,
  duration_hours INT          NOT NULL DEFAULT 0,
  active         BOOLEAN      NOT NULL DEFAULT true,
  created_at     TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_programs_active ON training_programs(active);

-- ============================================================
-- 4. trainees
-- ============================================================
CREATE TABLE IF NOT EXISTS trainees (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name   VARCHAR(255) NOT NULL,
  employee_id VARCHAR(100),
  national_id VARCHAR(100),
  email       VARCHAR(255),
  department  VARCHAR(255),
  created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_trainees_employee_id ON trainees(employee_id);
CREATE INDEX IF NOT EXISTS idx_trainees_national_id ON trainees(national_id);
CREATE INDEX IF NOT EXISTS idx_trainees_email       ON trainees(email);

-- ============================================================
-- 5. certificates
-- ============================================================
CREATE TABLE IF NOT EXISTS certificates (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  certificate_number  VARCHAR(50)  NOT NULL UNIQUE,
  trainee_id          UUID         NOT NULL REFERENCES trainees(id) ON DELETE RESTRICT,
  training_program_id UUID         NOT NULL REFERENCES training_programs(id) ON DELETE RESTRICT,
  issue_date          DATE         NOT NULL,
  expiry_date         DATE,
  certificate_hash    VARCHAR(64)  NOT NULL,
  qr_code_url         TEXT,
  status              VARCHAR(20)  NOT NULL DEFAULT 'valid'
                        CHECK (status IN ('valid', 'revoked', 'expired', 'suspended')),
  created_by          UUID         NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  created_at          TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_certs_certificate_number  ON certificates(certificate_number);
CREATE INDEX IF NOT EXISTS idx_certs_trainee_id          ON certificates(trainee_id);
CREATE INDEX IF NOT EXISTS idx_certs_program_id          ON certificates(training_program_id);
CREATE INDEX IF NOT EXISTS idx_certs_status              ON certificates(status);
CREATE INDEX IF NOT EXISTS idx_certs_issue_date          ON certificates(issue_date);
CREATE INDEX IF NOT EXISTS idx_certs_expiry_date         ON certificates(expiry_date);

-- ============================================================
-- 6. verification_log
-- ============================================================
CREATE TABLE IF NOT EXISTS verification_log (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  certificate_id    UUID         REFERENCES certificates(id) ON DELETE SET NULL,
  certificate_number VARCHAR(50),
  ip_address        VARCHAR(45),
  user_agent        TEXT,
  verification_time TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_verlog_cert_id   ON verification_log(certificate_id);
CREATE INDEX IF NOT EXISTS idx_verlog_cert_num  ON verification_log(certificate_number);
CREATE INDEX IF NOT EXISTS idx_verlog_time      ON verification_log(verification_time);

-- ============================================================
-- Done
-- ============================================================
SELECT 'Migration 001 complete' AS status;
