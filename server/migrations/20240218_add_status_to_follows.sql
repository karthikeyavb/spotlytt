-- Add status column to follows table
ALTER TABLE follows ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'pending';

-- Add check constraint for status values
ALTER TABLE follows ADD CONSTRAINT check_status CHECK (status IN ('pending', 'accepted', 'rejected'));

-- Update existing rows to 'accepted' (optional, assuming existing follows are valid)
UPDATE follows SET status = 'accepted' WHERE status = 'pending';
