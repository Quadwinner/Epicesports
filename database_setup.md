# Supabase Database Setup Guide

This guide explains how to set up your Supabase database for the Epic Esports platform from scratch.

## Option 1: Using the API Endpoint (Easiest)

1. Start your development server:
   ```
   npm run dev
   ```

2. Visit the test page in your browser:
   ```
   http://localhost:3000/test/login
   ```

3. Click the "Reset Database Schema" button.

4. You should see a success message once the database is set up correctly.

## Option 2: Using the Supabase SQL Editor (Manual)

If the API method doesn't work, you can manually set up the database:

1. Log in to your Supabase dashboard at https://supabase.com

2. Navigate to the SQL Editor section

3. Copy the contents of the `setup_complete_database.sql` file from the root of the project

4. Paste the SQL into the SQL Editor 

5. Click "Run" to execute the SQL

## Database Schema

The database includes the following tables:

- `players` - Core player information
- `player_profiles` - Extended player profiles with detailed information
- `tournaments` - Esports tournament details
- `tournament_registrations` - Player registrations for tournaments
- `events` - Community events and gatherings
- `event_registrations` - Player registrations for events
- `event_tickets` - Tickets for events
- `member_stats` - Player performance statistics

## Troubleshooting

If you encounter errors:

1. Check that you have the correct Supabase credentials in your `.env.local` file
2. Ensure the Supabase service role key has permissions to create tables
3. Try running each `CREATE TABLE` statement individually in the SQL Editor to pinpoint any specific issues
4. If you see constraint errors, you may need to drop existing tables first

## Creating a Test User

After setting up the database, you can create a test user:

1. Visit http://localhost:3000/test/login
2. Click "Create & Login Test User"
3. This will create a user with email `test@example.com` and password `Test123!` 
 
 