-- Add main_game column to players table if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS(
        SELECT column_name 
        FROM information_schema.columns 
        WHERE table_name='players' AND column_name='main_game'
    ) THEN
        ALTER TABLE players ADD COLUMN main_game TEXT;
        
        -- Create an index for the new column
        CREATE INDEX IF NOT EXISTS idx_players_main_game ON players(main_game);
        
        RAISE NOTICE 'main_game column added to players table';
    ELSE
        RAISE NOTICE 'main_game column already exists in players table';
    END IF;
END
$$; 