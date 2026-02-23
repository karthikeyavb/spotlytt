-- Add country_code and date_of_birth to users table
ALTER TABLE users ADD COLUMN IF NOT EXISTS country_code TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS date_of_birth DATE;
