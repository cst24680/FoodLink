-- Remove password hashing from database: set any bcrypt-hashed passwords to a plain text default
-- so users can log in with the default and change password if needed.
-- Run once: mysql -u root -p foodlink < Backend/migrations/remove-password-hashing.sql

USE foodlink;

-- Safe update mode requires WHERE on a key column; disable temporarily for this update
SET SQL_SAFE_UPDATES = 0;

-- Replace bcrypt hashes (passwords starting with $2a$, $2b$, $2y$) with plain text default
UPDATE users
SET password = 'password123'
WHERE password LIKE '$2%';

SET SQL_SAFE_UPDATES = 1;
