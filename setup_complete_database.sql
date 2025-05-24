-- Complete Database Setup for Epic Esports Platform
-- This script will recreate all necessary tables with proper relationships

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Drop tables if they exist (in reverse order of dependencies)
DROP TABLE IF EXISTS tournament_registrations;
DROP TABLE IF EXISTS event_registrations;
DROP TABLE IF EXISTS event_tickets;
DROP TABLE IF EXISTS tournaments;
DROP TABLE IF EXISTS events;
DROP TABLE IF EXISTS member_stats;
DROP TABLE IF EXISTS player_profiles;
DROP TABLE IF EXISTS players;
DROP TABLE IF EXISTS profiles;

-- Players Table (Core user data)
CREATE TABLE players (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID UNIQUE, -- Links to Supabase Auth user ID
  username VARCHAR(50) UNIQUE NOT NULL,
  display_name VARCHAR(100),
  email VARCHAR(255) UNIQUE NOT NULL,
  total_matches INT DEFAULT 0,
  wins INT DEFAULT 0,
  losses INT DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Player Profiles Table (Extended player information)
CREATE TABLE player_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID UNIQUE, -- Links to Supabase Auth user ID
  player_id UUID REFERENCES players(id) ON DELETE CASCADE,
  username VARCHAR(50) UNIQUE NOT NULL,
  display_name VARCHAR(100),
  email VARCHAR(255) UNIQUE NOT NULL,
  bio TEXT,
  main_game VARCHAR(50),
  country VARCHAR(100),
  state VARCHAR(100),
  city VARCHAR(100),
  birth_date DATE,
  avatar_url TEXT,
  banner_url TEXT,
  social_links JSONB DEFAULT '[]'::jsonb,
  experience_level VARCHAR(20) CHECK (experience_level IN ('beginner', 'intermediate', 'advanced', 'professional')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Member Stats Table (Performance statistics)
CREATE TABLE member_stats (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  player_id UUID REFERENCES players(id) ON DELETE CASCADE,
  game VARCHAR(50) NOT NULL,
  matches_played INT DEFAULT 0,
  wins INT DEFAULT 0,
  losses INT DEFAULT 0,
  win_rate FLOAT DEFAULT 0,
  rank VARCHAR(50),
  points INT DEFAULT 0,
  last_match_date TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(player_id, game)
);

-- Tournaments Table (Tournament listings)
CREATE TABLE tournaments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL,
  description TEXT,
  game VARCHAR(50) NOT NULL,
  game_image TEXT,
  banner_image TEXT,
  format VARCHAR(50),
  start_date TIMESTAMP WITH TIME ZONE NOT NULL,
  end_date TIMESTAMP WITH TIME ZONE,
  registration_deadline TIMESTAMP WITH TIME ZONE,
  prize_pool DECIMAL(10,2),
  max_teams INT,
  current_teams INT DEFAULT 0,
  team_size INT,
  entry_fee DECIMAL(10,2) DEFAULT 0,
  registration_fee DECIMAL(10,2) DEFAULT 0,
  is_public BOOLEAN DEFAULT true,
  featured BOOLEAN DEFAULT false,
  status VARCHAR(20) DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'ongoing', 'completed', 'cancelled')),
  rules TEXT,
  location VARCHAR(255),
  organizer_id UUID REFERENCES players(id),
  organizer JSONB DEFAULT '{}'::jsonb,
  prizes JSONB DEFAULT '[]'::jsonb,
  schedule JSONB DEFAULT '[]'::jsonb,
  bracket_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Tournament Registrations Table (Player registrations for tournaments)
CREATE TABLE tournament_registrations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  player_id UUID REFERENCES players(id) ON DELETE CASCADE,
  user_id UUID, -- Links to Supabase Auth user ID
  tournament_id UUID REFERENCES tournaments(id) ON DELETE CASCADE,
  team_name VARCHAR(100),
  team_data JSONB DEFAULT '{}'::jsonb,
  status VARCHAR(20) DEFAULT 'registered' CHECK (status IN ('registered', 'confirmed', 'withdrawn', 'disqualified')),
  payment_status VARCHAR(20) DEFAULT 'pending' CHECK (payment_status IN ('pending', 'completed', 'refunded', 'failed')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(player_id, tournament_id)
);

-- Events Table (Community events)
CREATE TABLE events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL,
  description TEXT,
  event_type VARCHAR(50),
  start_date TIMESTAMP WITH TIME ZONE NOT NULL,
  end_date TIMESTAMP WITH TIME ZONE,
  location VARCHAR(255),
  venue_details TEXT,
  image_url TEXT,
  banner_image TEXT,
  max_attendees INT,
  featured BOOLEAN DEFAULT false,
  is_public BOOLEAN DEFAULT true,
  registration_fee DECIMAL(10,2) DEFAULT 0,
  status VARCHAR(20) DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'ongoing', 'completed', 'cancelled')),
  organizer_id UUID REFERENCES players(id),
  organizer JSONB DEFAULT '{}'::jsonb,
  prizes JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Event Registrations Table (Player registrations for events)
CREATE TABLE event_registrations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  player_id UUID REFERENCES players(id) ON DELETE CASCADE,
  event_id UUID REFERENCES events(id) ON DELETE CASCADE,
  status VARCHAR(20) DEFAULT 'registered' CHECK (status IN ('registered', 'confirmed', 'cancelled')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(player_id, event_id)
);

-- Event Tickets Table (Tickets for events)
CREATE TABLE event_tickets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id UUID REFERENCES events(id) ON DELETE CASCADE,
  ticket_type VARCHAR(50) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  quantity_available INT,
  quantity_sold INT DEFAULT 0,
  sale_start_date TIMESTAMP WITH TIME ZONE,
  sale_end_date TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create indexes for better performance
CREATE INDEX idx_tournament_registrations_player_id ON tournament_registrations(player_id);
CREATE INDEX idx_tournament_registrations_tournament_id ON tournament_registrations(tournament_id);
CREATE INDEX idx_tournament_registrations_user_id ON tournament_registrations(user_id);
CREATE INDEX idx_events_start_date ON events(start_date);
CREATE INDEX idx_tournaments_start_date ON tournaments(start_date);
CREATE INDEX idx_tournaments_game ON tournaments(game);
CREATE INDEX idx_player_profiles_user_id ON player_profiles(user_id);
CREATE INDEX idx_players_user_id ON players(user_id);

-- Add helpful comments to tables
COMMENT ON TABLE players IS 'Core player information for the esports platform';
COMMENT ON TABLE player_profiles IS 'Extended player profiles with detailed information';
COMMENT ON TABLE tournaments IS 'Esports tournaments with details and configuration';
COMMENT ON TABLE tournament_registrations IS 'Player registrations for tournaments';
COMMENT ON TABLE events IS 'Community events and gatherings';
COMMENT ON TABLE event_registrations IS 'Player registrations for community events';
COMMENT ON TABLE event_tickets IS 'Tickets available for events';
COMMENT ON TABLE member_stats IS 'Player performance statistics by game';

-- Create RLS (Row Level Security) policies
-- This ensures users can only access their own data

-- Allow users to select their own profiles
ALTER TABLE player_profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY select_own_profile ON player_profiles FOR SELECT USING (auth.uid() = user_id);

-- Allow users to update their own profiles
CREATE POLICY update_own_profile ON player_profiles FOR UPDATE USING (auth.uid() = user_id);

-- Sample data for testing
-- Uncomment and modify as needed for your development environment

/*
-- Insert sample players
INSERT INTO players (id, username, display_name, email)
VALUES 
  (uuid_generate_v4(), 'player1', 'Test Player 1', 'player1@example.com'),
  (uuid_generate_v4(), 'player2', 'Test Player 2', 'player2@example.com');

-- Insert sample tournaments  
INSERT INTO tournaments (name, description, game, start_date, end_date, format, status)
VALUES
  ('Valorant Championship', 'Monthly Valorant tournament', 'valorant', NOW() + INTERVAL '7 days', NOW() + INTERVAL '8 days', 'Single Elimination', 'upcoming'),
  ('BGMI Battle Royale', 'Weekly BGMI competition', 'bgmi', NOW() + INTERVAL '3 days', NOW() + INTERVAL '3 days', 'Battle Royale', 'upcoming');
*/ 