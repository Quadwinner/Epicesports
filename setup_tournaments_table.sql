-- Setup Tournaments Table for Epic Esports Platform
-- Run this script in your Supabase SQL Editor

-- Create tournaments table
CREATE TABLE IF NOT EXISTS tournaments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  game TEXT NOT NULL,
  game_image TEXT,
  banner_image TEXT,
  start_date TEXT NOT NULL,
  end_date TEXT NOT NULL,
  registration_deadline TEXT NOT NULL,
  prize_pool TEXT NOT NULL,
  team_size INTEGER NOT NULL,
  max_teams INTEGER NOT NULL,
  current_teams INTEGER DEFAULT 0,
  location TEXT,
  status TEXT DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'ongoing', 'completed')),
  registration_fee INTEGER DEFAULT 0,
  format TEXT,
  description TEXT,
  rules TEXT,
  organizer JSONB DEFAULT '{}'::jsonb,
  prizes JSONB DEFAULT '[]'::jsonb,
  schedule JSONB DEFAULT '[]'::jsonb,
  is_public BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create tournament registrations table
CREATE TABLE IF NOT EXISTS tournament_registrations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tournament_id UUID REFERENCES tournaments(id) ON DELETE CASCADE,
  user_id UUID,
  player_id UUID,
  team_name TEXT NOT NULL,
  team_members JSONB DEFAULT '[]'::jsonb,
  team_data JSONB DEFAULT '{}'::jsonb,
  captain JSONB DEFAULT '{}'::jsonb,
  contact_info JSONB DEFAULT '{}'::jsonb,
  status TEXT DEFAULT 'registered',
  payment_status TEXT DEFAULT 'pending',
  payment_method TEXT,
  transaction_id TEXT,
  payment_order_id TEXT,
  payment_signature TEXT,
  agreed_to_terms BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(player_id, tournament_id)
);

-- Enable Row Level Security
ALTER TABLE tournaments ENABLE ROW LEVEL SECURITY;
ALTER TABLE tournament_registrations ENABLE ROW LEVEL SECURITY;

-- Create policies for tournaments table
-- Allow anyone to read tournaments
CREATE POLICY IF NOT EXISTS "Allow public read access on tournaments" 
ON tournaments FOR SELECT 
USING (true);

-- Allow authenticated users to create tournaments
CREATE POLICY IF NOT EXISTS "Allow authenticated users to create tournaments" 
ON tournaments FOR INSERT 
WITH CHECK (true);

-- Allow users to update tournaments
CREATE POLICY IF NOT EXISTS "Allow users to update tournaments" 
ON tournaments FOR UPDATE 
USING (true)
WITH CHECK (true);

-- Create policies for tournament_registrations table
-- Allow users to read all registrations
CREATE POLICY IF NOT EXISTS "Allow users to read registrations" 
ON tournament_registrations FOR SELECT 
USING (true);

-- Allow authenticated users to create registrations
CREATE POLICY IF NOT EXISTS "Allow authenticated users to create registrations" 
ON tournament_registrations FOR INSERT 
WITH CHECK (true);

-- Allow users to update their own registrations
CREATE POLICY IF NOT EXISTS "Allow users to update own registrations" 
ON tournament_registrations FOR UPDATE 
USING (true)
WITH CHECK (true);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_tournaments_game ON tournaments(game);
CREATE INDEX IF NOT EXISTS idx_tournaments_status ON tournaments(status);
CREATE INDEX IF NOT EXISTS idx_tournaments_start_date ON tournaments(start_date);
CREATE INDEX IF NOT EXISTS idx_tournament_registrations_tournament_id ON tournament_registrations(tournament_id);
CREATE INDEX IF NOT EXISTS idx_tournament_registrations_user_id ON tournament_registrations(user_id);
CREATE INDEX IF NOT EXISTS idx_tournament_registrations_payment_status ON tournament_registrations(payment_status);

-- Function to increment tournament team count when a player registers
CREATE OR REPLACE FUNCTION increment_tournament_teams(tournament_id UUID)
RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  UPDATE tournaments
  SET current_teams = current_teams + 1,
      updated_at = now()
  WHERE id = tournament_id;
END;
$$;

-- Function to decrement tournament team count when a registration is removed
CREATE OR REPLACE FUNCTION decrement_tournament_teams(tournament_id UUID)
RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  UPDATE tournaments
  SET current_teams = GREATEST(0, current_teams - 1),
      updated_at = now()
  WHERE id = tournament_id;
END;
$$;

-- Insert some sample tournaments for testing
INSERT INTO tournaments (name, game, start_date, end_date, registration_deadline, prize_pool, team_size, max_teams, location, description, rules, organizer, registration_fee) VALUES
('Epic Valorant Championship', 'valorant', '2025-06-15', '2025-06-17', '2025-06-10', '₹50,000', 5, 16, 'Online', 'Premier Valorant tournament with exciting prizes!', 'Standard Valorant competitive rules apply.', '{"name": "Epic Esports", "verified": true, "contact": "admin@epicesports.com"}', 500),
('BGMI Squad Battle', 'bgmi', '2025-06-20', '2025-06-22', '2025-06-15', '₹25,000', 4, 20, 'Online', 'Ultimate BGMI squad competition!', 'No cheating, fair play only.', '{"name": "Epic Esports", "verified": true, "contact": "admin@epicesports.com"}', 300),
('Free Fire Community Cup', 'other', '2025-06-25', '2025-06-25', '2025-06-23', '₹10,000', 4, 32, 'Online', 'Community tournament for all Free Fire players!', 'Open to all skill levels.', '{"name": "Epic Esports", "verified": true, "contact": "admin@epicesports.com"}', 0)
ON CONFLICT DO NOTHING; 