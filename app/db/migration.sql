-- Add deleted field to exercises table for soft delete
ALTER TABLE exercises ADD COLUMN deleted BOOLEAN DEFAULT FALSE;