-- Update tournament_registrations table to add missing columns
ALTER TABLE tournament_registrations 
ADD COLUMN IF NOT EXISTS user_id UUID,
ADD COLUMN IF NOT EXISTS team_name TEXT;

-- Create indexes for the new columns
CREATE INDEX IF NOT EXISTS idx_registrations_user_id ON tournament_registrations(user_id);

-- Update comment to explain the table structure
COMMENT ON TABLE tournament_registrations IS 'Tracks player registrations for tournaments with user_id for direct user lookup';

-- Update Tournament Registrations Table
-- Run this if you have an existing tournament_registrations table that's missing columns

-- Add missing columns to tournament_registrations table
DO $$ 
BEGIN 
    -- Add transaction_id column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='tournament_registrations' AND column_name='transaction_id') THEN
        ALTER TABLE tournament_registrations ADD COLUMN transaction_id TEXT;
        RAISE NOTICE 'Added transaction_id column';
    END IF;
    
    -- Add payment_order_id column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='tournament_registrations' AND column_name='payment_order_id') THEN
        ALTER TABLE tournament_registrations ADD COLUMN payment_order_id TEXT;
        RAISE NOTICE 'Added payment_order_id column';
    END IF;
    
    -- Add payment_signature column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='tournament_registrations' AND column_name='payment_signature') THEN
        ALTER TABLE tournament_registrations ADD COLUMN payment_signature TEXT;
        RAISE NOTICE 'Added payment_signature column';
    END IF;
    
    -- Add team_data column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='tournament_registrations' AND column_name='team_data') THEN
        ALTER TABLE tournament_registrations ADD COLUMN team_data JSONB DEFAULT '{}'::jsonb;
        RAISE NOTICE 'Added team_data column';
    END IF;
END $$;

-- Create or replace the increment function
CREATE OR REPLACE FUNCTION increment_tournament_teams(tournament_id UUID)
RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  UPDATE tournaments
  SET current_teams = current_teams + 1,
      updated_at = now()
  WHERE id = tournament_id;
END;
$$;

-- Create or replace the decrement function
CREATE OR REPLACE FUNCTION decrement_tournament_teams(tournament_id UUID)
RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  UPDATE tournaments
  SET current_teams = GREATEST(0, current_teams - 1),
      updated_at = now()
  WHERE id = tournament_id;
END;
$$;

-- Add unique constraint if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'tournament_registrations_player_id_tournament_id_key'
    ) THEN
        ALTER TABLE tournament_registrations 
        ADD CONSTRAINT tournament_registrations_player_id_tournament_id_key 
        UNIQUE(player_id, tournament_id);
        RAISE NOTICE 'Added unique constraint on player_id, tournament_id';
    END IF;
END $$;

-- Create indexes if they don't exist
CREATE INDEX IF NOT EXISTS idx_tournament_registrations_payment_status ON tournament_registrations(payment_status);
CREATE INDEX IF NOT EXISTS idx_tournament_registrations_payment_order_id ON tournament_registrations(payment_order_id);
CREATE INDEX IF NOT EXISTS idx_tournament_registrations_transaction_id ON tournament_registrations(transaction_id);

SELECT 'Tournament registrations table updated successfully!' as result; 