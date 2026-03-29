/**
 * SAFE PASSWORD UPDATE QUERIES
 * 
 * Company: Wingspann Global Pvt Ltd
 * Database: PostgreSQL
 * Table: users
 * 
 * IMPORTANT: Update password_hash ONLY for:
 * - Active users (is_active = TRUE)
 * - Non-deleted users (is_deleted = FALSE)
 */

-- ========================================
-- STEP 1: Generate hash using Node script
-- ========================================
-- Run: node hashPassword.js
-- This generates a bcrypt hash of "Admin@123"


-- ========================================
-- STEP 2: Verify user exists before update
-- ========================================
SELECT id, username, is_active, is_deleted, created_at
FROM users
WHERE username = 'admin';


-- ========================================
-- STEP 3: Safe password update query
-- ========================================
-- IMPORTANT: REPLACE 'PASTE_HASH_HERE' with actual hash from hashPassword.js
UPDATE users
SET 
  password_hash = 'PASTE_HASH_HERE',
  updated_at = CURRENT_TIMESTAMP
WHERE 
  username = 'admin'
  AND is_deleted = FALSE
  AND is_active = TRUE;


-- ========================================
-- STEP 4: Verify update successful
-- ========================================
SELECT id, username, is_active, is_deleted, updated_at
FROM users
WHERE username = 'admin';


-- ========================================
-- REFERENCE: Full user columns
-- ========================================
/*
users table structure:
- id (PRIMARY KEY)
- username (UNIQUE, NOT NULL)
- password_hash (NOT NULL)
- role_id (FOREIGN KEY → roles.id)
- is_active (BOOLEAN, DEFAULT TRUE)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
- is_deleted (BOOLEAN, DEFAULT FALSE)
*/
