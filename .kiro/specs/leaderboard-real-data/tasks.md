# Implementation Plan

- [x] 1. Update leaderboard data service to use player_profiles table
  - Modify `src/lib/supabase-leaderboard.ts` to query `player_profiles` instead of non-existent `players` table
  - Remove the fallback mock data function that returns fake player data
  - Update table reference from `playersTable` to `player_profiles`
  - _Requirements: 1.1, 1.2, 4.1_

- [x] 2. Implement real statistics calculation from tournament data
  - Create functions to calculate actual win rates from tournament registrations
  - Aggregate real match counts and performance metrics from database
  - Join player_profiles with registrations table to get tournament participation data
  - _Requirements: 2.1, 2.2, 2.3_

- [ ] 3. Fix game filtering to use correct column names
  - Update game filtering logic to use `main_game` column from `player_profiles` table
  - Add proper error handling for missing columns with graceful fallback
  - Test filtering works with actual game data from registered players
  - _Requirements: 3.1, 3.2, 3.3, 4.2_

- [x] 4. Replace mock data with proper empty state handling
  - Remove the `provideFallbackLeaderboardData` function that returns fake players
  - Implement proper empty state when no real players exist in database
  - Add meaningful error messages for database connection issues
  - _Requirements: 1.3, 4.3_

- [ ] 5. Update leaderboard API to handle real data scenarios
  - Modify `/api/leaderboard` route to properly handle empty results
  - Add validation for required database tables and columns
  - Implement proper HTTP status codes for different error scenarios
  - _Requirements: 4.1, 4.2, 4.3_

- [ ] 6. Test leaderboard with real player data
  - Verify leaderboard displays actual usernames from player_profiles table
  - Test game filtering works with real main_game values
  - Validate statistics calculations are accurate based on tournament data
  - _Requirements: 1.1, 1.2, 2.1, 2.2, 3.1, 3.2_

- [ ] 7. Add proper error handling and user feedback
  - Implement user-friendly error messages for database issues
  - Add loading states and empty data states to frontend
  - Create fallback behavior that doesn't mislead users with fake data
  - _Requirements: 1.3, 4.1, 4.2, 4.3_