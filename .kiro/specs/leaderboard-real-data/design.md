# Design Document

## Overview

The leaderboard system currently queries a non-existent `players` table and falls back to mock data when the query fails. The actual player data exists in the `player_profiles` table, along with tournament performance data in the `registrations` and `tournaments` tables. The solution involves updating the leaderboard data layer to use the correct table structure and calculate real statistics from tournament participation.

## Architecture

### Current State Analysis

1. **Data Layer Issue**: Queries `players` table which doesn't exist
2. **Fallback Behavior**: Returns hardcoded mock data when queries fail
3. **Missing Integration**: Doesn't utilize existing `player_profiles`, `registrations`, or `tournaments` tables
4. **Statistics Calculation**: Uses fake calculated values instead of real tournament performance

### Target State Design

1. **Correct Table Usage**: Query `player_profiles` table for player information
2. **Real Statistics**: Calculate win rates and performance from actual tournament data
3. **Proper Error Handling**: Show meaningful messages when no data exists
4. **Game Filtering**: Use `main_game` field from `player_profiles` for accurate filtering

## Components and Interfaces

### 1. Leaderboard Data Service

**Component**: `src/lib/supabase-leaderboard.ts`
- **Current State**: Queries non-existent `players` table
- **Target State**: Query `player_profiles` with joins to tournament data
- **Interface**: Database query layer with proper error handling

### 2. Statistics Calculation Engine

**Component**: New statistics calculation logic
- **Purpose**: Calculate real win rates, kill counts, and match statistics
- **Data Sources**: `player_profiles`, `registrations`, `tournaments` tables
- **Interface**: Statistical aggregation functions

### 3. Game Filtering System

**Component**: Game-specific leaderboard filtering
- **Current State**: Attempts to filter by non-existent `main_game` column
- **Target State**: Use actual `main_game` field from `player_profiles`
- **Interface**: Query filtering with graceful fallback

## Data Models

### Player Profile Data Model

```typescript
interface PlayerProfile {
  id: string;
  user_id: string;
  username: string;
  display_name: string;
  main_game: string;
  avatar_url: string;
  role: string;
  created_at: string;
  updated_at: string;
}
```

### Tournament Performance Data Model

```typescript
interface TournamentPerformance {
  player_id: string;
  tournament_id: string;
  status: 'registered' | 'confirmed' | 'completed';
  placement: number;
  kills: number;
  matches_played: number;
  matches_won: number;
}
```

### Leaderboard Entry Data Model

```typescript
interface LeaderboardEntry {
  rank: number;
  player: string;
  avatar: string;
  score: number;
  winRate: number;
  kills: number;
  matches: number;
  mainGame: string;
}
```

## Error Handling

### Database Connection Issues

1. **Connection Failures**: Display "Unable to load leaderboard" message
2. **Table Missing**: Provide setup instructions for missing tables
3. **Column Missing**: Gracefully handle missing columns with fallback queries

### Data Availability

1. **No Players**: Show "No players registered yet" message
2. **No Tournament Data**: Display basic player info with zero statistics
3. **Incomplete Data**: Handle partial data gracefully with default values

## Testing Strategy

### Data Integration Tests

1. **Real Data Query**: Verify queries return actual player data
2. **Statistics Calculation**: Test win rate and performance calculations
3. **Game Filtering**: Validate filtering works with real game data

### Error Handling Tests

1. **Missing Tables**: Test graceful handling of missing database tables
2. **Missing Columns**: Verify fallback behavior for schema changes
3. **Empty Data**: Test behavior with no registered players

### Performance Tests

1. **Query Optimization**: Ensure leaderboard queries are efficient
2. **Large Dataset**: Test performance with many players
3. **Concurrent Access**: Verify system handles multiple simultaneous requests

## Implementation Approach

### Phase 1: Fix Data Source
- Update `supabase-leaderboard.ts` to query `player_profiles` table
- Remove fallback to mock data
- Implement proper error handling

### Phase 2: Real Statistics
- Calculate actual win rates from tournament data
- Aggregate real kill counts and match statistics
- Join player profiles with tournament performance data

### Phase 3: Enhanced Features
- Implement proper game filtering
- Add tournament-specific leaderboards
- Include seasonal performance tracking

## Technical Decisions

### Decision 1: Use player_profiles as Primary Data Source
**Rationale**: This table contains actual registered player data
**Trade-off**: Need to join with tournament data for statistics
**Alternative**: Create a separate leaderboard table (more complex)

### Decision 2: Calculate Statistics in Real-Time
**Rationale**: Ensures data is always current and accurate
**Trade-off**: Slightly slower query performance
**Alternative**: Pre-calculate and cache statistics (more complex)

### Decision 3: Graceful Degradation for Missing Data
**Rationale**: Better user experience than showing errors
**Trade-off**: May show incomplete information
**Alternative**: Strict error handling (worse user experience)

### Decision 4: Remove Mock Data Fallback
**Rationale**: Mock data is misleading and doesn't represent real system state
**Trade-off**: May show empty leaderboards initially
**Alternative**: Keep mock data (misleading to users)