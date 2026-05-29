-- ============================================================
-- 002: Seed Data (demo data for 3 orgs, ~50 employees, 2 cycles)
-- ============================================================

-- ============================================================
-- Organizations
-- ============================================================
INSERT INTO organizations (id, name, code, parent_id, effective_start_date) VALUES
  ('00000000-0000-0000-0000-000000000001', 'Acme Corporation', 'ACME', NULL, '2020-01-01'),
  ('00000000-0000-0000-0000-000000000002', 'Technology Division', 'TECH', '00000000-0000-0000-0000-000000000001', '2020-01-01'),
  ('00000000-0000-0000-0000-000000000003', 'Operations Division', 'OPS', '00000000-0000-0000-0000-000000000001', '2020-01-01'),
  ('00000000-0000-0000-0000-000000000004', 'Finance Division', 'FIN', '00000000-0000-0000-0000-000000000001', '2020-01-01'),
  ('00000000-0000-0000-0000-000000000005', 'Engineering', 'ENG', '00000000-0000-0000-0000-000000000002', '2021-01-01'),
  ('00000000-0000-0000-0000-000000000006', 'Product Management', 'PM', '00000000-0000-0000-0000-000000000002', '2021-01-01');

-- ============================================================
-- Users (passwords are bcrypt of "Password123!")
-- ============================================================
INSERT INTO users (id, email, password_hash, first_name, last_name, role, organization_id) VALUES
  ('10000000-0000-0000-0000-000000000001', 'admin@acme.com',     '$2a$10$Xl0yhvzLIaJCDdKBS0Lld.ksK.9lFml6xdNFXNOSqvFHKtZ9PNOGy', 'System',  'Admin',     'system_admin', '00000000-0000-0000-0000-000000000001'),
  ('10000000-0000-0000-0000-000000000002', 'hrbp@acme.com',      '$2a$10$Xl0yhvzLIaJCDdKBS0Lld.ksK.9lFml6xdNFXNOSqvFHKtZ9PNOGy', 'Sarah',   'Mitchell',  'hrbp',         '00000000-0000-0000-0000-000000000001'),
  ('10000000-0000-0000-0000-000000000003', 'exec@acme.com',      '$2a$10$Xl0yhvzLIaJCDdKBS0Lld.ksK.9lFml6xdNFXNOSqvFHKtZ9PNOGy', 'James',   'Carter',    'executive',    '00000000-0000-0000-0000-000000000001'),
  ('10000000-0000-0000-0000-000000000004', 'reviewer@acme.com',  '$2a$10$Xl0yhvzLIaJCDdKBS0Lld.ksK.9lFml6xdNFXNOSqvFHKtZ9PNOGy', 'Michael', 'Torres',    'reviewer',     '00000000-0000-0000-0000-000000000002'),
  ('10000000-0000-0000-0000-000000000005', 'hrbp2@acme.com',     '$2a$10$Xl0yhvzLIaJCDdKBS0Lld.ksK.9lFml6xdNFXNOSqvFHKtZ9PNOGy', 'Lisa',    'Chen',      'hrbp',         '00000000-0000-0000-0000-000000000002'),
  ('10000000-0000-0000-0000-000000000006', 'facilitator@acme.com','$2a$10$Xl0yhvzLIaJCDdKBS0Lld.ksK.9lFml6xdNFXNOSqvFHKtZ9PNOGy','Robert',  'Hayes',     'facilitator',  '00000000-0000-0000-0000-000000000001'),
  ('10000000-0000-0000-0000-000000000007', 'reviewer2@acme.com', '$2a$10$Xl0yhvzLIaJCDdKBS0Lld.ksK.9lFml6xdNFXNOSqvFHKtZ9PNOGy', 'Amanda',  'Wong',      'reviewer',     '00000000-0000-0000-0000-000000000003'),
  ('10000000-0000-0000-0000-000000000008', 'exec2@acme.com',     '$2a$10$Xl0yhvzLIaJCDdKBS0Lld.ksK.9lFml6xdNFXNOSqvFHKtZ9PNOGy', 'Diana',   'Patel',     'executive',    '00000000-0000-0000-0000-000000000002');

-- Update org hrbp refs
UPDATE organizations SET hrbp_user_id = '10000000-0000-0000-0000-000000000002' WHERE id = '00000000-0000-0000-0000-000000000001';
UPDATE organizations SET hrbp_user_id = '10000000-0000-0000-0000-000000000005' WHERE id IN ('00000000-0000-0000-0000-000000000002','00000000-0000-0000-0000-000000000005','00000000-0000-0000-0000-000000000006');

-- ============================================================
-- Employees
-- ============================================================
INSERT INTO employees (id, employee_number, first_name, last_name, email, job_title, job_family, job_level, organization_id, manager_id, critical_role_flag) VALUES
  -- Technology Division leadership
  ('20000000-0000-0000-0000-000000000001', 'E001', 'Diana',    'Patel',     'diana.patel@acme.com',     'VP of Engineering',          'Engineering',    'VP',        '00000000-0000-0000-0000-000000000002', NULL, TRUE),
  ('20000000-0000-0000-0000-000000000002', 'E002', 'Kevin',    'Zhang',     'kevin.zhang@acme.com',     'Director of Product',        'Product',        'Director',  '00000000-0000-0000-0000-000000000006', '20000000-0000-0000-0000-000000000001', TRUE),
  ('20000000-0000-0000-0000-000000000003', 'E003', 'Priya',    'Sharma',    'priya.sharma@acme.com',    'Senior Software Engineer',   'Engineering',    'Senior',    '00000000-0000-0000-0000-000000000005', '20000000-0000-0000-0000-000000000001', FALSE),
  ('20000000-0000-0000-0000-000000000004', 'E004', 'Marcus',   'Johnson',   'marcus.johnson@acme.com',  'Software Engineer II',       'Engineering',    'Mid',       '00000000-0000-0000-0000-000000000005', '20000000-0000-0000-0000-000000000003', FALSE),
  ('20000000-0000-0000-0000-000000000005', 'E005', 'Sofia',    'Hernandez', 'sofia.hernandez@acme.com', 'Product Manager',            'Product',        'Mid',       '00000000-0000-0000-0000-000000000006', '20000000-0000-0000-0000-000000000002', FALSE),
  ('20000000-0000-0000-0000-000000000006', 'E006', 'Tyler',    'Brooks',    'tyler.brooks@acme.com',    'Staff Engineer',             'Engineering',    'Staff',     '00000000-0000-0000-0000-000000000005', '20000000-0000-0000-0000-000000000001', TRUE),
  ('20000000-0000-0000-0000-000000000007', 'E007', 'Mei',      'Lin',       'mei.lin@acme.com',         'Senior Product Manager',     'Product',        'Senior',    '00000000-0000-0000-0000-000000000006', '20000000-0000-0000-0000-000000000002', FALSE),
  ('20000000-0000-0000-0000-000000000008', 'E008', 'Amir',     'Hassan',    'amir.hassan@acme.com',     'Principal Engineer',         'Engineering',    'Principal', '00000000-0000-0000-0000-000000000005', '20000000-0000-0000-0000-000000000001', TRUE),
  ('20000000-0000-0000-0000-000000000009', 'E009', 'Jennifer', 'Walsh',     'jennifer.walsh@acme.com',  'Software Engineer I',        'Engineering',    'Junior',    '00000000-0000-0000-0000-000000000005', '20000000-0000-0000-0000-000000000003', FALSE),
  ('20000000-0000-0000-0000-000000000010', 'E010', 'Carlos',   'Rivera',    'carlos.rivera@acme.com',   'DevOps Engineer',            'Engineering',    'Senior',    '00000000-0000-0000-0000-000000000005', '20000000-0000-0000-0000-000000000006', FALSE),
  -- Operations Division
  ('20000000-0000-0000-0000-000000000011', 'E011', 'Patricia', 'Moore',     'patricia.moore@acme.com',  'VP of Operations',           'Operations',     'VP',        '00000000-0000-0000-0000-000000000003', NULL, TRUE),
  ('20000000-0000-0000-0000-000000000012', 'E012', 'David',    'Thompson',  'david.thompson@acme.com',  'Director of Supply Chain',   'Operations',     'Director',  '00000000-0000-0000-0000-000000000003', '20000000-0000-0000-0000-000000000011', TRUE),
  ('20000000-0000-0000-0000-000000000013', 'E013', 'Rachel',   'Kim',       'rachel.kim@acme.com',      'Operations Manager',         'Operations',     'Manager',   '00000000-0000-0000-0000-000000000003', '20000000-0000-0000-0000-000000000011', FALSE),
  ('20000000-0000-0000-0000-000000000014', 'E014', 'Brian',    'Nakamura',  'brian.nakamura@acme.com',  'Supply Chain Analyst',       'Operations',     'Mid',       '00000000-0000-0000-0000-000000000003', '20000000-0000-0000-0000-000000000012', FALSE),
  ('20000000-0000-0000-0000-000000000015', 'E015', 'Sandra',   'Williams',  'sandra.williams@acme.com', 'Process Improvement Lead',   'Operations',     'Senior',    '00000000-0000-0000-0000-000000000003', '20000000-0000-0000-0000-000000000013', FALSE),
  ('20000000-0000-0000-0000-000000000016', 'E016', 'Paul',     'Garcia',    'paul.garcia@acme.com',     'Logistics Coordinator',      'Operations',     'Junior',    '00000000-0000-0000-0000-000000000003', '20000000-0000-0000-0000-000000000013', FALSE),
  ('20000000-0000-0000-0000-000000000017', 'E017', 'Michelle', 'Robinson',  'michelle.robinson@acme.com','Quality Manager',           'Operations',     'Manager',   '00000000-0000-0000-0000-000000000003', '20000000-0000-0000-0000-000000000011', FALSE),
  ('20000000-0000-0000-0000-000000000018', 'E018', 'Thomas',   'Lewis',     'thomas.lewis@acme.com',    'Warehouse Director',         'Operations',     'Director',  '00000000-0000-0000-0000-000000000003', '20000000-0000-0000-0000-000000000011', TRUE),
  -- Finance Division
  ('20000000-0000-0000-0000-000000000019', 'E019', 'Elizabeth','Clark',     'elizabeth.clark@acme.com', 'CFO',                        'Finance',        'C-Suite',   '00000000-0000-0000-0000-000000000004', NULL, TRUE),
  ('20000000-0000-0000-0000-000000000020', 'E020', 'Gregory',  'Walker',    'gregory.walker@acme.com',  'Finance Director',           'Finance',        'Director',  '00000000-0000-0000-0000-000000000004', '20000000-0000-0000-0000-000000000019', TRUE),
  ('20000000-0000-0000-0000-000000000021', 'E021', 'Natalie',  'Hall',      'natalie.hall@acme.com',    'Senior Financial Analyst',   'Finance',        'Senior',    '00000000-0000-0000-0000-000000000004', '20000000-0000-0000-0000-000000000020', FALSE),
  ('20000000-0000-0000-0000-000000000022', 'E022', 'Benjamin', 'Young',     'benjamin.young@acme.com',  'Financial Controller',       'Finance',        'Manager',   '00000000-0000-0000-0000-000000000004', '20000000-0000-0000-0000-000000000020', FALSE),
  ('20000000-0000-0000-0000-000000000023', 'E023', 'Victoria', 'Allen',     'victoria.allen@acme.com',  'FP&A Manager',               'Finance',        'Manager',   '00000000-0000-0000-0000-000000000004', '20000000-0000-0000-0000-000000000020', FALSE),
  ('20000000-0000-0000-0000-000000000024', 'E024', 'Christopher','Scott',   'christopher.scott@acme.com','Treasury Analyst',          'Finance',        'Mid',       '00000000-0000-0000-0000-000000000004', '20000000-0000-0000-0000-000000000022', FALSE),
  ('20000000-0000-0000-0000-000000000025', 'E025', 'Jessica',  'Adams',     'jessica.adams@acme.com',   'Internal Audit Lead',        'Finance',        'Senior',    '00000000-0000-0000-0000-000000000004', '20000000-0000-0000-0000-000000000020', FALSE),
  -- More Engineering employees
  ('20000000-0000-0000-0000-000000000026', 'E026', 'Nathan',   'Baker',     'nathan.baker@acme.com',    'Engineering Manager',        'Engineering',    'Manager',   '00000000-0000-0000-0000-000000000005', '20000000-0000-0000-0000-000000000001', TRUE),
  ('20000000-0000-0000-0000-000000000027', 'E027', 'Stephanie','Evans',     'stephanie.evans@acme.com', 'Frontend Engineer',          'Engineering',    'Mid',       '00000000-0000-0000-0000-000000000005', '20000000-0000-0000-0000-000000000026', FALSE),
  ('20000000-0000-0000-0000-000000000028', 'E028', 'Andrew',   'Turner',    'andrew.turner@acme.com',   'Backend Engineer',           'Engineering',    'Mid',       '00000000-0000-0000-0000-000000000005', '20000000-0000-0000-0000-000000000026', FALSE),
  ('20000000-0000-0000-0000-000000000029', 'E029', 'Lauren',   'Phillips',  'lauren.phillips@acme.com', 'QA Engineer',                'Engineering',    'Mid',       '00000000-0000-0000-0000-000000000005', '20000000-0000-0000-0000-000000000026', FALSE),
  ('20000000-0000-0000-0000-000000000030', 'E030', 'Jason',    'Campbell',  'jason.campbell@acme.com',  'Data Engineer',              'Engineering',    'Senior',    '00000000-0000-0000-0000-000000000005', '20000000-0000-0000-0000-000000000026', FALSE);

-- ============================================================
-- Review Cycles
-- ============================================================
INSERT INTO review_cycles (id, name, description, organization_id, status, start_date, end_date, calibration_date, approval_deadline, facilitator_id, created_by) VALUES
  (
    '30000000-0000-0000-0000-000000000001',
    'Q1 2026 Annual Talent Review',
    'Annual talent review and succession planning cycle for all divisions.',
    '00000000-0000-0000-0000-000000000001',
    'in_progress',
    '2026-01-15',
    '2026-03-31',
    '2026-03-15',
    '2026-03-25',
    '10000000-0000-0000-0000-000000000006',
    '10000000-0000-0000-0000-000000000002'
  ),
  (
    '30000000-0000-0000-0000-000000000002',
    'Technology Division Mid-Year Review',
    'Mid-year talent calibration for the Technology Division.',
    '00000000-0000-0000-0000-000000000002',
    'calibration',
    '2025-07-01',
    '2025-08-31',
    '2025-08-15',
    '2025-08-25',
    '10000000-0000-0000-0000-000000000006',
    '10000000-0000-0000-0000-000000000005'
  ),
  (
    '30000000-0000-0000-0000-000000000003',
    'Operations Q4 Review',
    'Q4 talent review for Operations Division.',
    '00000000-0000-0000-0000-000000000003',
    'draft',
    '2026-10-01',
    '2026-11-30',
    NULL,
    NULL,
    '10000000-0000-0000-0000-000000000006',
    '10000000-0000-0000-0000-000000000002'
  );

-- ============================================================
-- Review Assignments
-- ============================================================
INSERT INTO review_assignments (cycle_id, employee_id, reviewer_id) VALUES
  -- Cycle 1 assignments
  ('30000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000004'),
  ('30000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000004'),
  ('30000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000005', '10000000-0000-0000-0000-000000000004'),
  ('30000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000011', '10000000-0000-0000-0000-000000000007'),
  ('30000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000012', '10000000-0000-0000-0000-000000000007'),
  -- Cycle 2 assignments
  ('30000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000004'),
  ('30000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000006', '10000000-0000-0000-0000-000000000004'),
  ('30000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000008', '10000000-0000-0000-0000-000000000004'),
  ('30000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000026', '10000000-0000-0000-0000-000000000004');

-- ============================================================
-- Assessments (submitted, some calibrated)
-- ============================================================
INSERT INTO assessments (cycle_id, employee_id, reviewer_id, performance_rating, potential_rating, leadership_rating, values_alignment_rating, learning_agility_rating, retention_risk, mobility_flag, strengths_comments, development_comments, is_draft, submitted_at, calibration_adjustment) VALUES
  ('30000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000004', 4, 5, 4, 5, 5, 'low',    TRUE, 'Exceptional technical leadership and architecture skills.', 'Develop executive communication and stakeholder management.', FALSE, NOW() - INTERVAL '10 days', 0),
  ('30000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000006', '10000000-0000-0000-0000-000000000004', 5, 4, 4, 4, 4, 'low',    TRUE, 'Outstanding technical depth. Key contributor to platform architecture.', 'Mentoring and knowledge sharing needs improvement.', FALSE, NOW() - INTERVAL '9 days', 1),
  ('30000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000008', '10000000-0000-0000-0000-000000000004', 5, 5, 5, 5, 5, 'low',    TRUE, 'Top performer. Strategic thinker with strong execution track record.', 'Ready for VP role within 12 months.', FALSE, NOW() - INTERVAL '8 days', 0),
  ('30000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000026', '10000000-0000-0000-0000-000000000004', 3, 4, 3, 4, 4, 'medium', FALSE,'Good team management and delivery focus.', 'Technical skills need deepening. Consider stretch assignments.', FALSE, NOW() - INTERVAL '7 days', 0),
  ('30000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000011', '10000000-0000-0000-0000-000000000007', 4, 4, 4, 4, 3, 'low',    FALSE,'Strong operational execution and team leadership.', 'Strategic thinking could be elevated for VP pipeline.', FALSE, NOW() - INTERVAL '5 days', 0),
  ('30000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000012', '10000000-0000-0000-0000-000000000007', 4, 3, 3, 4, 3, 'low',    FALSE,'Solid domain expertise in supply chain.', 'Leadership presence and cross-functional influence.', FALSE, NOW() - INTERVAL '4 days', 0),
  ('30000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000004', 4, 5, 4, 5, 5, 'low',    TRUE, 'Consistent high performance with growing influence.', 'Prepare for staff engineer transition.', FALSE, NOW() - INTERVAL '3 days', 0),
  ('30000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000004', 3, 3, 2, 4, 3, 'medium', FALSE,'Reliable delivery on assigned work.', 'Needs to improve initiative and ownership.', FALSE, NOW() - INTERVAL '2 days', 0),
  ('30000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000005', '10000000-0000-0000-0000-000000000004', 4, 4, 3, 4, 4, 'low',    TRUE, 'Strong customer empathy and product sense.', 'Technical acumen for data-driven decisions.', FALSE, NOW() - INTERVAL '1 day', 0);

-- ============================================================
-- Succession Plans
-- ============================================================
INSERT INTO succession_plans (id, organization_id, cycle_id, target_employee_id, target_role_title, is_critical, notes, created_by) VALUES
  ('40000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002', '30000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000001', 'VP of Engineering',      TRUE, 'Critical leadership role. Must maintain 2+ successors.', '10000000-0000-0000-0000-000000000002'),
  ('40000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000002', '30000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000002', 'Director of Product',    TRUE, 'Product leadership pipeline is thin.', '10000000-0000-0000-0000-000000000002'),
  ('40000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000003', '30000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000011', 'VP of Operations',       TRUE, 'Retirement risk within 3 years.', '10000000-0000-0000-0000-000000000002'),
  ('40000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000004', NULL,                                   '20000000-0000-0000-0000-000000000019', 'CFO',                    TRUE, 'Board-level succession planning required.', '10000000-0000-0000-0000-000000000002');

-- ============================================================
-- Successor Slates
-- ============================================================
INSERT INTO successor_slates (succession_plan_id, candidate_employee_id, readiness, rank, notes, is_emergency_successor) VALUES
  -- VP Engineering successors
  ('40000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000008', 'ready_now',          1, 'Strong candidate. Already operating at VP level in many situations.', FALSE),
  ('40000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000006', 'one_to_two_years',   2, 'Technical depth is there; needs executive presence development.', FALSE),
  ('40000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000026', 'three_to_five_years',3, 'High potential manager. Significant development needed.', FALSE),
  -- Director Product successors
  ('40000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000007', 'one_to_two_years',   1, 'Strong product instincts; needs broader organizational exposure.', FALSE),
  ('40000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000005', 'three_to_five_years',2, 'Promising. Would benefit from a stretch P&L assignment.', FALSE),
  -- VP Operations successors
  ('40000000-0000-0000-0000-000000000003', '20000000-0000-0000-0000-000000000012', 'one_to_two_years',   1, 'Domain expert. Accelerate cross-functional leadership exposure.', FALSE),
  ('40000000-0000-0000-0000-000000000003', '20000000-0000-0000-0000-000000000013', 'three_to_five_years',2, 'Good manager. Not yet ready for VP scope.', FALSE),
  ('40000000-0000-0000-0000-000000000003', '20000000-0000-0000-0000-000000000017', 'three_to_five_years',3, 'Strong functional expertise; limited strategic exposure.', FALSE),
  -- CFO successors
  ('40000000-0000-0000-0000-000000000004', '20000000-0000-0000-0000-000000000020', 'one_to_two_years',   1, 'Finance Director with strong board presence.', TRUE),
  ('40000000-0000-0000-0000-000000000004', '20000000-0000-0000-0000-000000000023', 'three_to_five_years',2, 'High potential FP&A leader.', FALSE);

-- ============================================================
-- Notifications
-- ============================================================
INSERT INTO notifications (user_id, title, message, type, entity_type, entity_id) VALUES
  ('10000000-0000-0000-0000-000000000004', 'Assessment Due', 'You have 3 pending assessments due by March 25, 2026.', 'warning', 'review_cycle', '30000000-0000-0000-0000-000000000001'),
  ('10000000-0000-0000-0000-000000000005', 'Calibration Session Scheduled', 'Technology Division calibration session scheduled for March 15, 2026.', 'info', 'review_cycle', '30000000-0000-0000-0000-000000000002'),
  ('10000000-0000-0000-0000-000000000003', 'Succession Plan Updated', 'VP Engineering succession plan has been updated with new candidates.', 'info', 'succession_plan', '40000000-0000-0000-0000-000000000001'),
  ('10000000-0000-0000-0000-000000000002', 'Review Cycle In Progress', 'Q1 2026 Annual Talent Review is now in progress. 14 assessments pending.', 'info', 'review_cycle', '30000000-0000-0000-0000-000000000001');

-- ============================================================
-- Audit Log entries
-- ============================================================
INSERT INTO audit_logs (user_id, user_email, action, entity_type, entity_id, new_values) VALUES
  ('10000000-0000-0000-0000-000000000002', 'hrbp@acme.com',      'CREATE', 'review_cycle',    '30000000-0000-0000-0000-000000000001', '{"name":"Q1 2026 Annual Talent Review","status":"draft"}'),
  ('10000000-0000-0000-0000-000000000002', 'hrbp@acme.com',      'UPDATE', 'review_cycle',    '30000000-0000-0000-0000-000000000001', '{"status":"in_progress"}'),
  ('10000000-0000-0000-0000-000000000004', 'reviewer@acme.com',  'SUBMIT', 'assessment',      NULL, '{"employee_id":"20000000-0000-0000-0000-000000000003","performance_rating":4,"potential_rating":5}'),
  ('10000000-0000-0000-0000-000000000006', 'facilitator@acme.com','CALIBRATE','assessment',   NULL, '{"calibration_adjustment":1,"calibration_notes":"Adjusted after group discussion"}'),
  ('10000000-0000-0000-0000-000000000002', 'hrbp@acme.com',      'CREATE', 'succession_plan', '40000000-0000-0000-0000-000000000001', '{"target_role":"VP of Engineering"}');
