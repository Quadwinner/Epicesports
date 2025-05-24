import { connectToDatabase } from './mongodb';
import { ObjectId } from 'mongodb';

/**
 * Get a user profile from MongoDB by user ID
 */
export async function getMongoDBProfileById(userId: string) {
  try {
    console.log(`Attempting to fetch MongoDB profile for user ID: ${userId}`);
    
    const { db } = await connectToDatabase();
    
    // Try to parse as ObjectId if it matches the pattern
    let query;
    if (/^[0-9a-fA-F]{24}$/.test(userId)) {
      try {
        query = { 
          $or: [
            { userId: new ObjectId(userId) },
            { user_id: new ObjectId(userId) }
          ]
        };
        console.log('Using ObjectId query:', JSON.stringify(query));
      } catch (err) {
        // Fallback to string if ObjectId parsing fails
        query = { 
          $or: [
            { userId: userId },
            { user_id: userId }
          ]
        };
      }
    } else {
      query = { 
        $or: [
          { userId: userId },
          { user_id: userId }
        ]
      };
    }
    
    // First try to find player by userId field
    let player = await db.collection('players').findOne(query);
    
    // If not found, try using _id directly (in case userId is actually the _id)
    if (!player && /^[0-9a-fA-F]{24}$/.test(userId)) {
      try {
        player = await db.collection('players').findOne({ _id: new ObjectId(userId) });
        if (player) {
          console.log('Found player using _id field instead of userId');
        }
      } catch (err) {
        console.error('Error querying by _id:', err);
      }
    }
    
    // Try by email directly (in case userId is actually an email)
    if (!player && userId.includes('@')) {
      try {
        player = await db.collection('players').findOne({ email: userId });
        if (player) {
          console.log('Found player directly by email');
        }
      } catch (err) {
        console.error('Error querying by email:', err);
      }
    }
    
    // If still not found, try to find a user and then get their player profile
    if (!player) {
      console.log('Player not found directly, looking up by user record...');
      
      // Try to find a user with this ID
      let user;
      if (/^[0-9a-fA-F]{24}$/.test(userId)) {
        try {
          user = await db.collection('users').findOne({ _id: new ObjectId(userId) });
        } catch (err) {
          console.error('Error querying user by _id:', err);
        }
      }
      
      // If no user found by ID, try by email
      if (!user && userId.includes('@')) {
        try {
          user = await db.collection('users').findOne({ email: userId });
          if (user) {
            console.log('Found user by email:', userId);
          }
        } catch (err) {
          console.error('Error querying user by email:', err);
        }
      }
      
      // If user found, look for player with this user's ID or email
      if (user) {
        console.log('Found user record, searching for linked player profile with user id:', user._id);
        
        // Try by userId directly
        player = await db.collection('players').findOne({ 
          $or: [
            { userId: user._id },
            { user_id: user._id },
            { userId: user._id.toString() },
            { user_id: user._id.toString() }
          ]
        });
        
        // If still not found, try by email
        if (!player && user.email) {
          console.log('Trying by user email:', user.email);
          player = await db.collection('players').findOne({ email: user.email });
        }
      }
    }
    
    // Last resort: directly create a profile from user data if we have a user but no player
    if (!player) {
      console.log('No player profile found, trying to create one from user record...');
      
      let user;
      
      // Try to find user by ID or email
      if (/^[0-9a-fA-F]{24}$/.test(userId)) {
        user = await db.collection('users').findOne({ _id: new ObjectId(userId) });
      } else if (userId.includes('@')) {
        user = await db.collection('users').findOne({ email: userId });
      }
      
      if (user) {
        console.log('Creating temporary player profile from user data');
        
        // Create a temporary player object from user data
        player = {
          _id: user._id,
          userId: user._id,
          username: user.username || user.name?.replace(/\s+/g, '') || user.email?.split('@')[0] || `user_${user._id.toString().substring(0, 8)}`,
          displayName: user.name || user.displayName || user.email?.split('@')[0],
          email: user.email,
          createdAt: user.createdAt || user.created_at || new Date(),
          // Default stats
          totalTournaments: 0,
          tournamentsWon: 0,
          totalMatches: 0,
          matchesWon: 0
        };
      }
    }
    
    if (player) {
      console.log('Successfully found player profile in MongoDB:', player._id.toString());
      
      // Convert MongoDB _id to string for consistent handling
      const formattedPlayer = {
        ...player,
        _id: player._id.toString(),
        userId: player.userId ? (typeof player.userId === 'object' ? player.userId.toString() : player.userId) : null,
        // Transform to camelCase and appropriate field names
        id: player._id.toString(),
        username: player.username || player.gamertag || `user_${player._id.toString().substring(0, 8)}`, 
        displayName: player.displayName || player.display_name || player.name || player.username,
        mainGame: player.mainGame || player.main_game || player.primaryGame || player.primary_game || 'Not specified',
        createdAt: player.createdAt || player.created_at || new Date().toISOString(),
        // Include statistics fields
        totalTournaments: player.totalTournaments || player.total_tournaments || 0,
        tournamentsWon: player.tournamentsWon || player.tournaments_won || player.wins || 0,
        totalMatches: player.totalMatches || player.total_matches || 0,
        matchesWon: player.matchesWon || player.matches_won || 0,
        // Social and profile details
        bio: player.bio || '',
        location: player.location || '',
        social: player.social || player.socialLinks || player.social_links || {},
        email: player.email || ''
      };
      
      return formattedPlayer;
    }
    
    console.log('No player profile found in MongoDB for user:', userId);
    return null;
  } catch (error) {
    console.error('Error fetching MongoDB profile:', error);
    return null;
  }
}

/**
 * Get all player registrations from MongoDB
 */
export async function getMongoDBPlayerRegistrations(userId: string) {
  try {
    const { db } = await connectToDatabase();
    
    // First get the player to ensure we have the right ID
    const player = await getMongoDBProfileById(userId);
    
    if (!player) {
      console.log('No player profile found for registrations');
      return [];
    }
    
    // Try to find registrations using player ID
    const playerId = player.id || player._id;
    const email = player.email;
    console.log(`Looking for registrations with playerId: ${playerId} or email: ${email}`);
    
    let registrations: any[] = [];
    
    // Try in tournament_registrations collection first
    const tournamentRegistrations = await db.collection('tournament_registrations')
      .find({
        $or: [
          { playerId },
          { userId },
          { player_id: playerId },
          { user_id: userId },
          { 'captain.email': email }
        ]
      }).toArray();
    
    if (tournamentRegistrations.length > 0) {
      console.log(`Found ${tournamentRegistrations.length} registrations in tournament_registrations collection`);
      registrations = tournamentRegistrations;
    } else {
      console.log('No registrations found in regular collections, checking more collections...');
      
      // Try in registrations collection
      const generalRegistrations = await db.collection('registrations')
        .find({
          $or: [
            { playerId },
            { userId },
            { player_id: playerId },
            { user_id: userId },
            { email }
          ]
        }).toArray();
        
      if (generalRegistrations.length > 0) {
        console.log(`Found ${generalRegistrations.length} registrations in registrations collection`);
        registrations = generalRegistrations;
      }
      
      // Also check players collection for tournament registrations - they might be embedded
      if (registrations.length === 0) {
        try {
          const playerWithRegistrations = await db.collection('players').findOne({
            $or: [
              { _id: playerId },
              { id: playerId },
              { email }
            ]
          });
          
          if (playerWithRegistrations?.registrations?.length > 0) {
            console.log(`Found ${playerWithRegistrations.registrations.length} embedded registrations in player document`);
            registrations = playerWithRegistrations.registrations;
          }
        } catch (err) {
          console.error('Error checking player document for registrations:', err);
        }
      }
      
      // Last resort: check the tournaments collection for players field
      if (registrations.length === 0) {
        console.log('No registrations found in regular collections, checking tournaments collection for player records');
        
        const tournamentsByPlayerId = await db.collection('tournaments').find({
          $or: [
            { 'players.id': playerId },
            { 'players.email': email },
            { 'registrations.playerId': playerId },
            { 'registrations.userId': userId },
            { 'registrations.user_id': userId },
            { 'registrations.player_id': playerId },
            { 'registrations.playerEmail': email },
            { 'registrations.email': email }
          ]
        }).toArray();
        
        if (tournamentsByPlayerId.length > 0) {
          console.log(`Found ${tournamentsByPlayerId.length} tournaments with player registration`);
          
          // Extract registrations from tournaments
          tournamentsByPlayerId.forEach((tournament: any) => {
            if (tournament.registrations && Array.isArray(tournament.registrations)) {
              // Find registrations for this player
              const playerRegs = tournament.registrations.filter((reg: any) => 
                (reg.playerId === playerId) || 
                (reg.userId === userId) || 
                (reg.player_id === playerId) || 
                (reg.user_id === userId) || 
                (reg.email === email) ||
                (reg.playerEmail === email)
              );
              
              // Add tournament data to each registration
              if (playerRegs.length > 0) {
                const tournamentData = {
                  id: tournament._id || tournament.id,
                  name: tournament.name,
                  game: tournament.game,
                  startDate: tournament.startDate || tournament.start_date,
                  endDate: tournament.endDate || tournament.end_date
                };
                
                registrations = [
                  ...registrations,
                  ...playerRegs.map((reg: any) => ({
                    ...reg,
                    tournamentId: tournament._id || tournament.id,
                    tournament: tournamentData
                  }))
                ];
              }
            } else if (tournament.players && Array.isArray(tournament.players)) {
              // If there's a players array but no registrations, create synthetic registrations
              const playerEntry = tournament.players.find((p: any) => 
                (p.id === playerId) || 
                (p.email === email)
              );
              
              if (playerEntry) {
                const tournamentData = {
                  id: tournament._id || tournament.id,
                  name: tournament.name,
                  game: tournament.game,
                  startDate: tournament.startDate || tournament.start_date,
                  endDate: tournament.endDate || tournament.end_date
                };
                
                // Create a registration from player entry
                registrations.push({
                  tournamentId: tournament._id || tournament.id,
                  playerId: playerEntry.id,
                  teamName: playerEntry.teamName || 'Individual',
                  status: 'registered',
                  createdAt: playerEntry.joinedAt || tournament.createdAt || new Date(),
                  tournament: tournamentData
                });
              }
            }
          });
        }
      }
    }
    
    if (registrations.length === 0) {
      console.log(`No registrations found in MongoDB for player: ${playerId}`);
    } else {
      console.log(`Found a total of ${registrations.length} registrations for player: ${playerId}`);
    }
    
    return registrations;
  } catch (error) {
    console.error('Error fetching MongoDB player registrations:', error);
    return [];
  }
}

/**
 * Get player statistics from MongoDB
 */
export async function getMongoDBPlayerStats(userId: string) {
  try {
    // First get the player profile
    const profile = await getMongoDBProfileById(userId);
    
    if (!profile) {
      return null;
    }
    
    // Extract stats from profile or build from registrations
    return {
      totalTournaments: profile.totalTournaments || 0,
      tournamentsWon: profile.tournamentsWon || 0,
      totalMatches: profile.totalMatches || 0,
      matchesWon: profile.matchesWon || 0,
      wins: profile.wins || 0,
      losses: profile.losses || 0,
      winRate: profile.winRate || 0,
      achievements: profile.achievements || []
    };
  } catch (error) {
    console.error('Error fetching MongoDB player stats:', error);
    return null;
  }
} 
 