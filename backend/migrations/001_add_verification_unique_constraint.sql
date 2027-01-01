-- Migration: Add unique constraint on verification table for (email, type)
-- This prevents race conditions when sending verification codes
-- Fixes B18: Race condition in verification code storage

ALTER TABLE verification 
ADD CONSTRAINT verification_email_type_unique UNIQUE (email, type);