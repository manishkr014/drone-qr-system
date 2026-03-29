-- ============================================
-- Incidents Demo Seed Script
-- ============================================
-- This script inserts demo incidents with various
-- severity levels and statuses
--
-- Usage: psql -U <user> -d <database> -f seed_incidents.sql

-- Insert demo incidents for drones
INSERT INTO incidents (
  drone_id,
  severity,
  status,
  description,
  root_cause,
  corrective_action,
  created_at,
  updated_at
)
SELECT 
  d.id,
  CASE (ROW_NUMBER() OVER (ORDER BY d.id)) % 3
    WHEN 0 THEN 'low'::text
    WHEN 1 THEN 'medium'::text
    ELSE 'high'::text
  END as severity,
  CASE (ROW_NUMBER() OVER (ORDER BY d.id)) % 3
    WHEN 0 THEN 'open'::text
    WHEN 1 THEN 'resolved'::text
    ELSE 'closed'::text
  END as status,
  CASE (ROW_NUMBER() OVER (ORDER BY d.id)) % 3
    WHEN 0 THEN 'Camera sensor malfunction during flight operations. Erratic focus behavior detected.'
    WHEN 1 THEN 'Battery voltage drop below threshold. Unexpected power depletion during 15-minute mission.'
    ELSE 'GPS signal loss in urban canyon environment. Navigation interrupted for 45 seconds.'
  END as description,
  CASE (ROW_NUMBER() OVER (ORDER BY d.id)) % 3
    WHEN 0 THEN 'Manufacturing defect in camera module. Improper solder joint detected.'
    WHEN 1 THEN 'Battery cell degradation. High internal resistance measured.'
    ELSE 'Environmental interference. Dense building structures blocked satellite signals.'
  END as root_cause,
  CASE (ROW_NUMBER() OVER (ORDER BY d.id)) % 3
    WHEN 0 THEN 'Replace camera module with QC-certified unit. Implement automated post-manufacturing inspection.'
    WHEN 1 THEN 'Replace battery pack with new unit. Update battery qualification process with ESR testing.'
    ELSE 'Update firmware to improve GPS acquisition algorithm. Enhance urban flight handling.'
  END as corrective_action,
  NOW() - INTERVAL '1 day' * (ROW_NUMBER() OVER (ORDER BY d.id)),
  NOW() - INTERVAL '12 hours' * (ROW_NUMBER() OVER (ORDER BY d.id))
FROM drones d
WHERE (d.deleted_at IS NULL OR d.is_deleted = FALSE)
  AND NOT EXISTS (
    SELECT 1 FROM incidents i 
    WHERE i.drone_id = d.id
  )
LIMIT 50
ON CONFLICT DO NOTHING;

-- Verify the insertion
SELECT 'Incidents Seeded Successfully' as status,
       COUNT(*) as total_incidents,
       COUNT(CASE WHEN severity = 'low' THEN 1 END) as low_severity,
       COUNT(CASE WHEN severity = 'medium' THEN 1 END) as medium_severity,
       COUNT(CASE WHEN severity = 'high' THEN 1 END) as high_severity,
       COUNT(CASE WHEN status = 'open' THEN 1 END) as open_incidents,
       COUNT(CASE WHEN status = 'resolved' THEN 1 END) as resolved_incidents,
       COUNT(CASE WHEN status = 'closed' THEN 1 END) as closed_incidents
FROM incidents;
