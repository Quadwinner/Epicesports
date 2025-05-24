-- Update tournament_registrations table to add missing columns
ALTER TABLE tournament_registrations 
ADD COLUMN IF NOT EXISTS user_id UUID,
ADD COLUMN IF NOT EXISTS team_name TEXT;

-- Create indexes for the new columns
CREATE INDEX IF NOT EXISTS idx_registrations_user_id ON tournament_registrations(user_id);

-- Update comment to explain the table structure
COMMENT ON TABLE tournament_registrations IS 'Tracks player registrations for tournaments with user_id for direct user lookup'; 