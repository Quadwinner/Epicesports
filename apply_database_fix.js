// Script to apply database fixes to Supabase
// Run with: node apply_database_fix.js

const fs = require('fs');
const fetch = require('node-fetch');
require('dotenv').config({ path: '.env.local' });

// Supabase configuration
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Error: Supabase URL or service role key is missing.');
  console.error('Make sure NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are defined in .env.local');
  process.exit(1);
}

// Function to execute a SQL statement using Supabase REST API
async function executeSql(sql) {
  try {
    const response = await fetch(`${supabaseUrl}/rest/v1/rpc/exec_sql`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': supabaseServiceKey,
        'Authorization': `Bearer ${supabaseServiceKey}`
      },
      body: JSON.stringify({ query: sql })
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      return { 
        success: false, 
        error: `API Error: ${response.status} ${response.statusText}`,
        details: errorData
      };
    }
    
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

// First, we need to create the exec_sql function if it doesn't exist
async function createExecSqlFunction() {
  console.log('Creating or replacing the exec_sql function...');
  
  const createFunctionSql = `
    CREATE OR REPLACE FUNCTION exec_sql(query text) 
    RETURNS void AS $$
    BEGIN
      EXECUTE query;
    END;
    $$ LANGUAGE plpgsql SECURITY DEFINER;
  `;
  
  try {
    // Use direct REST API call since the function might not exist yet
    const response = await fetch(`${supabaseUrl}/rest/v1/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': supabaseServiceKey,
        'Authorization': `Bearer ${supabaseServiceKey}`,
        'Prefer': 'params=single-object',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        query: createFunctionSql
      })
    });
    
    if (!response.ok) {
      console.log(`Failed to create exec_sql function: ${response.status} ${response.statusText}`);
      console.log('We will try to continue anyway...');
    } else {
      console.log('Successfully created exec_sql function');
    }
  } catch (error) {
    console.log(`Error creating function: ${error.message}`);
    console.log('We will try to continue anyway...');
  }
}

async function applyDatabaseFix() {
  try {
    // First try to create the exec_sql function
    await createExecSqlFunction();
    
    console.log('Reading SQL script...');
    const sqlScript = fs.readFileSync('./comprehensive_fix.sql', 'utf8');
    
    // Split the script by semicolons to execute each statement separately
    const statements = sqlScript
      .split(';')
      .filter(statement => statement.trim() !== '')
      .map(statement => statement.trim() + ';');
    
    console.log(`Found ${statements.length} SQL statements to execute.`);
    
    let successCount = 0;
    let errorCount = 0;
    
    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i];
      console.log(`Executing statement ${i + 1}/${statements.length}...`);
      
      const result = await executeSql(statement);
      
      if (result.success) {
        console.log(`Successfully executed statement ${i + 1}.`);
        successCount++;
      } else {
        console.error(`Error executing statement ${i + 1}: ${result.error}`);
        if (result.details) {
          console.error('Details:', JSON.stringify(result.details, null, 2));
        }
        errorCount++;
      }
    }
    
    console.log('\nDatabase fix complete!');
    console.log(`Successful statements: ${successCount}/${statements.length}`);
    console.log(`Failed statements: ${errorCount}/${statements.length}`);
    
    if (errorCount > 0) {
      console.log('\nSome statements failed. This might be normal if:');
      console.log('- Tables or functions already exist');
      console.log('- You don\'t have permission for certain operations');
      console.log('- There are dependency issues between statements');
    }
    
    console.log('\nNext steps:');
    console.log('1. Restart your development server');
    console.log('2. Access http://localhost:3000/test/login to verify the fix');
    
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

// Run the fix
applyDatabaseFix(); 
 
 