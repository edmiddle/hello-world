-- ============================================================
-- 001: Initial Schema
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Roles enum
CREATE TYPE user_role AS ENUM (
  'system_admin',
  'hrbp',
  'executive',
  'reviewer',
  'facilitator',
  'viewer'
);

-- Review cycle workflow states
CREATE TYPE cycle_status AS ENUM (
  'draft',
  'planning',
  'reviewer_assignment',
  'in_progress',
  'calibration',
  'awaiting_approval',
  'finalized',
  'completed',
  'archived'
);

-- Readiness categories
CREATE TYPE readiness_category AS ENUM (
  'ready_now',
  'one_to_two_years',
  'three_to_five_years'
);

-- ============================================================
-- Organizations (hierarchical)
-- ============================================================
CREATE TABLE organizations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  code VARCHAR(50) UNIQUE NOT NULL,
  parent_id UUID REFERENCES organizations(id) ON DELETE SET NULL,
  effective_start_date DATE NOT NULL DEFAULT CURRENT_DATE,
  effective_end_date DATE,
  hrbp_user_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_org_parent ON organizations(parent_id);

-- ============================================================
-- Users
-- ============================================================
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  role user_role NOT NULL DEFAULT 'viewer',
  organization_id UUID REFERENCES organizations(id) ON DELETE SET NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_org ON users(organization_id);

-- Add FK from organizations.hrbp_user_id to users
ALTER TABLE organizations ADD CONSTRAINT fk_org_hrbp FOREIGN KEY (hrbp_user_id) REFERENCES users(id) ON DELETE SET NULL;

-- ============================================================
-- Employees
-- ============================================================
CREATE TABLE employees (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  employee_number VARCHAR(50) UNIQUE NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  job_title VARCHAR(255) NOT NULL,
  job_family VARCHAR(100) NOT NULL,
  job_level VARCHAR(50),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE RESTRICT,
  manager_id UUID REFERENCES employees(id) ON DELETE SET NULL,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  critical_role_flag BOOLEAN NOT NULL DEFAULT FALSE,
  hire_date DATE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_emp_org ON employees(organization_id);
CREATE INDEX idx_emp_manager ON employees(manager_id);
CREATE INDEX idx_emp_critical ON employees(critical_role_flag);

-- ============================================================
-- Review Cycles
-- ============================================================
CREATE TABLE review_cycles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE RESTRICT,
  status cycle_status NOT NULL DEFAULT 'draft',
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  calibration_date DATE,
  approval_deadline DATE,
  facilitator_id UUID REFERENCES users(id) ON DELETE SET NULL,
  created_by UUID NOT NULL REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_cycles_org ON review_cycles(organization_id);
CREATE INDEX idx_cycles_status ON review_cycles(status);

-- ============================================================
-- Review Assignments (who reviews whom in a cycle)
-- ============================================================
CREATE TABLE review_assignments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  cycle_id UUID NOT NULL REFERENCES review_cycles(id) ON DELETE CASCADE,
  employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  reviewer_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  UNIQUE(cycle_id, employee_id)
);

CREATE INDEX idx_assign_cycle ON review_assignments(cycle_id);
CREATE INDEX idx_assign_reviewer ON review_assignments(reviewer_id);

-- ============================================================
-- Assessments
-- ============================================================
CREATE TABLE assessments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  cycle_id UUID NOT NULL REFERENCES review_cycles(id) ON DELETE CASCADE,
  employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  reviewer_id UUID NOT NULL REFERENCES users(id),
  -- Core ratings 1-5
  performance_rating SMALLINT CHECK (performance_rating BETWEEN 1 AND 5),
  potential_rating SMALLINT CHECK (potential_rating BETWEEN 1 AND 5),
  -- Additional dimensions (1-5)
  leadership_rating SMALLINT CHECK (leadership_rating BETWEEN 1 AND 5),
  values_alignment_rating SMALLINT CHECK (values_alignment_rating BETWEEN 1 AND 5),
  learning_agility_rating SMALLINT CHECK (learning_agility_rating BETWEEN 1 AND 5),
  -- Risk & mobility
  retention_risk VARCHAR(20) CHECK (retention_risk IN ('low', 'medium', 'high')),
  mobility_flag BOOLEAN DEFAULT FALSE,
  -- Comments
  strengths_comments TEXT,
  development_comments TEXT,
  overall_comments TEXT,
  -- Calibration
  calibration_adjustment SMALLINT DEFAULT 0,
  calibration_notes TEXT,
  calibrated_by UUID REFERENCES users(id),
  calibrated_at TIMESTAMPTZ,
  -- State
  is_draft BOOLEAN NOT NULL DEFAULT TRUE,
  submitted_at TIMESTAMPTZ,
  locked BOOLEAN NOT NULL DEFAULT FALSE,
  locked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(cycle_id, employee_id)
);

CREATE INDEX idx_assess_cycle ON assessments(cycle_id);
CREATE INDEX idx_assess_employee ON assessments(employee_id);
CREATE INDEX idx_assess_reviewer ON assessments(reviewer_id);

-- ============================================================
-- Succession Plans
-- ============================================================
CREATE TABLE succession_plans (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE RESTRICT,
  cycle_id UUID REFERENCES review_cycles(id) ON DELETE SET NULL,
  -- The role being planned for (usually tied to a critical-role employee or position)
  target_employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  target_role_title VARCHAR(255) NOT NULL,
  is_critical BOOLEAN NOT NULL DEFAULT TRUE,
  notes TEXT,
  created_by UUID NOT NULL REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_succ_org ON succession_plans(organization_id);
CREATE INDEX idx_succ_target ON succession_plans(target_employee_id);

-- ============================================================
-- Successor Slates (candidates for a succession plan)
-- ============================================================
CREATE TABLE successor_slates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  succession_plan_id UUID NOT NULL REFERENCES succession_plans(id) ON DELETE CASCADE,
  candidate_employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  readiness readiness_category NOT NULL,
  rank SMALLINT NOT NULL DEFAULT 1,
  notes TEXT,
  is_emergency_successor BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(succession_plan_id, candidate_employee_id)
);

CREATE INDEX idx_slate_plan ON successor_slates(succession_plan_id);
CREATE INDEX idx_slate_candidate ON successor_slates(candidate_employee_id);

-- ============================================================
-- Audit Logs (immutable — no UPDATE or DELETE)
-- ============================================================
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  user_email VARCHAR(255),
  action VARCHAR(100) NOT NULL,
  entity_type VARCHAR(100) NOT NULL,
  entity_id UUID,
  old_values JSONB,
  new_values JSONB,
  ip_address INET,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_audit_user ON audit_logs(user_id);
CREATE INDEX idx_audit_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_created ON audit_logs(created_at DESC);

-- Prevent updates and deletes on audit_logs
CREATE RULE audit_no_update AS ON UPDATE TO audit_logs DO INSTEAD NOTHING;
CREATE RULE audit_no_delete AS ON DELETE TO audit_logs DO INSTEAD NOTHING;

-- ============================================================
-- Notifications
-- ============================================================
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  type VARCHAR(50) NOT NULL DEFAULT 'info',
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  entity_type VARCHAR(100),
  entity_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_notif_user ON notifications(user_id, is_read);

-- updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_org_updated BEFORE UPDATE ON organizations FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_user_updated BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_emp_updated BEFORE UPDATE ON employees FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_cycle_updated BEFORE UPDATE ON review_cycles FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_assess_updated BEFORE UPDATE ON assessments FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_succ_updated BEFORE UPDATE ON succession_plans FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_slate_updated BEFORE UPDATE ON successor_slates FOR EACH ROW EXECUTE FUNCTION update_updated_at();
