-- ============================================
-- Flight Permissions Demo Seed Script
-- ============================================
-- This script adds approved flight permissions 
-- for all non-deleted drones for 180 days
-- 
-- Usage: psql -U <user> -d <database> -f seed_flight_permissions.sql

-- Insert flight permissions for all active drones
INSERT INTO flight_permissions (drone_id, status, valid_from, valid_until, approved_by, approved_at, created_at)
SELECT 
  d.id,
  'approved'::text,
  CURRENT_DATE,
  CURRENT_DATE + INTERVAL '180 days',
  1,
  NOW(),
  NOW()
FROM drones d
WHERE (d.deleted_at IS NULL OR d.is_deleted = FALSE)
  AND NOT EXISTS (
    SELECT 1 FROM flight_permissions fp 
    WHERE fp.drone_id = d.id
  )
ON CONFLICT DO NOTHING;

-- Verify the insertion
SELECT 'Flight Permissions Seeded Successfully' as status,
       COUNT(*) as total_permissions
FROM flight_permissions
WHERE status = 'approved'
  AND valid_until >= CURRENT_DATE;
