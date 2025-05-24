# Running the Epic Esports Project

Follow these steps to properly run the project after the MongoDB to Supabase migration fixes:

## 1. Set Up Supabase Database

1. Log in to your Supabase account at https://supabase.com
2. Go to the SQL Editor in your Supabase project
3. Run the main database setup script:
   - Copy and paste the contents of `setup_database.sql` into the SQL Editor
   - Click "Run" to execute the script

4. Run the player profiles setup script:
   - Copy and paste the contents of `setup_player_profiles.sql` into the SQL Editor
   - Click "Run" to execute the script

## 2. Check Environment Variables

Make sure your `.env.local` file has the correct Supabase configuration:

```
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

You can find these values in your Supabase project settings.

## 3. Start the Development Server

Run the following command in your terminal:

```bash
npm run dev
```

## 4. Seed Initial Data (Optional)

If you want to populate your database with sample data:

1. Start the development server as mentioned above
2. Visit the following URLs in your browser:

- Tournaments: http://localhost:3000/api/seed/tournaments
- Players: http://localhost:3000/api/seed/players
- Profile: http://localhost:3000/api/seed/profile

## 5. Register and Log In

1. Visit http://localhost:3000/register to create a new account directly in Supabase
2. Log in at http://localhost:3000/login with your newly created account

## Troubleshooting

If you encounter any issues:

1. Check the console logs for error messages
2. Verify that your database tables are set up correctly in Supabase
3. Make sure your environment variables are correctly configured
4. Clear your browser cache and cookies if you experience authentication issues

The MongoDB integration has been fixed by properly converting MongoDB IDs to valid UUIDs for Supabase, which previously caused UUID format errors. 
 
 