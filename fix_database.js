// Fix the database by ensuring main_game column exists in players table
require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

async function fixDatabase() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  
  if (!supabaseUrl || !supabaseServiceKey) {
    console.error('Supabase URL or service key not found in .env.local');
    process.exit(1);
  }
  
  // Create a Supabase admin client with service role key (for direct SQL execution)
  const supabase = createClient(supabaseUrl, supabaseServiceKey);
  
  try {
    console.log('Checking if main_game column exists in players table...');
    
    // Check if column exists
    const { data: columns, error: columnError } = await supabase
      .from('players')
      .select('main_game')
      .limit(1);
    
    if (columnError) {
      if (columnError.code === '42703') { // PostgreSQL code for column not found
        console.log('main_game column does not exist. Creating it now...');
        
        // Execute raw SQL to add the column
        const { error: sqlError } = await supabase.rpc('exec_sql', {
          sql_query: `
            ALTER TABLE players 
            ADD COLUMN IF NOT EXISTS main_game TEXT;
            
            CREATE INDEX IF NOT EXISTS idx_players_main_game 
            ON players(main_game);
          `
        });
        
        if (sqlError) {
          throw sqlError;
        }
        
        console.log('Successfully added main_game column to players table');
      } else {
        throw columnError;
      }
    } else {
      console.log('main_game column already exists in players table');
    }
    
    // Verify column exists
    const { data: verifyData, error: verifyError } = await supabase
      .from('players')
      .select('main_game')
      .limit(1);
    
    if (verifyError) {
      throw verifyError;
    }
    
    console.log('Verification successful! main_game column is accessible');
    
  } catch (error) {
    console.error('Error fixing database:', error);
    
    // Fallback to direct SQL approach if RPC doesn't work
    try {
      console.log('Attempting direct SQL execution...');
      const { error } = await supabase.rpc('exec_sql', {
        sql_query: `
          DO $$
          BEGIN
              IF NOT EXISTS(
                  SELECT column_name 
                  FROM information_schema.columns 
                  WHERE table_name='players' AND column_name='main_game'
              ) THEN
                  ALTER TABLE players ADD COLUMN main_game TEXT;
                  CREATE INDEX IF NOT EXISTS idx_players_main_game ON players(main_game);
                  RAISE NOTICE 'main_game column added to players table';
              ELSE
                  RAISE NOTICE 'main_game column already exists in players table';
              END IF;
          END
          $$;
        `
      });
      
      if (error) {
        console.error('Error executing SQL directly:', error);
        throw error;
      }
      
      console.log('Successfully executed SQL to fix the database');
    } catch (fallbackError) {
      console.error('Fallback approach failed:', fallbackError);
      process.exit(1);
    }
  }
}

fixDatabase(); 