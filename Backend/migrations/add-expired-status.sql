-- Add 'expired' and 'rejected' to donations.status ENUM (fixes "Data truncated for column 'status'" when marking expired donations)
-- Run once: mysql -u root -p foodlink < migrations/add-expired-status.sql

USE foodlink;

ALTER TABLE donations
MODIFY COLUMN status ENUM('posted', 'accepted', 'picked', 'delivered', 'rejected', 'cancelled', 'expired') DEFAULT 'posted';
