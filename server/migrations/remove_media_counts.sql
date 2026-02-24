-- Migration to remove audio and video counts from users table
ALTER TABLE users 
DROP COLUMN IF EXISTS videos_count,
DROP COLUMN IF EXISTS audios_count;
