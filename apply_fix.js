require('dotenv').config({ path: '.env.local' });
const { Pool } = require('pg');
const fs = require('fs');

async function executeSQL() {
  const connectionString = process.env.POSTGRES_URL || process.env.DATABASE_URL;
  
  if (!connectionString) {
    console.error('No database connection string found in .env.local');
    process.exit(1);
  }
  
  const pool = new Pool({ connectionString });
  
  try {
    console.log('Loading SQL file...');
    const sql = fs.readFileSync('add_main_game_column.sql', 'utf8');
    
    console.log('Executing SQL to add main_game column...');
    await pool.query(sql);
    
    console.log('Successfully executed SQL to add main_game column');
  } catch (error) {
    console.error('Error executing SQL:', error);
  } finally {
    await pool.end();
  }
}

executeSQL(); 