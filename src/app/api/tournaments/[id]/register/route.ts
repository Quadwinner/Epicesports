import { NextRequest, NextResponse } from 'next/server';
import { getTournamentById } from '@/lib/supabase';
import { createRegistration, getRegistrations } from '@/lib/supabase-registrations';
import { validateRegistration } from '@/lib/validation';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import crypto from 'crypto';

/**
 * @swagger
 * /api/tournaments/{id}/register:
 *   post:
 *     description: Register for a tournament
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - teamName
 *               - teamMembers
 *               - captain
 *               - contactInfo
 *             properties:
 *               teamName:
 *                 type: string
 *               teamMembers:
 *                 type: array
 *               captain:
 *                 type: object
 *               contactInfo:
 *                 type: object
 *     responses:
 *       201:
 *         description: Registration created successfully
 *       400:
 *         description: Bad request
 *       404:
 *         description: Tournament not found
 *       409:
 *         description: Already registered or tournament full
 */
export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Get authenticated user from NextAuth session
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }
    
    // Access params.id asynchronously to fix Next.js warning
    const tournamentId = await Promise.resolve(params.id);
    const body = await req.json();
    
    // Extract registration details
    const { teamName, teamMembers, captain, contactInfo } = body;
    
    // Use authenticated user ID from NextAuth session
    let userId = session.user.id || session.user.email || '';
    
    // Validate required fields
    if (!userId || !teamName || !teamMembers || !captain || !contactInfo) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }
    
    // Create a UUID from the userId if it's not already in UUID format
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(userId)) {
      console.log(`Converting userId ${userId} to UUID format for Supabase compatibility`);
      
      // Generate a proper UUID v4 for Supabase
      userId = crypto.randomUUID();
      console.log(`Generated UUID: ${userId}`);
    }
    
    // Check if tournament exists
    const tournament = await getTournamentById(tournamentId);
    if (!tournament) {
      return NextResponse.json(
        { error: 'Tournament not found' },
        { status: 404 }
      );
    }
    
    // Check if tournament is open for registration
    if (tournament.status !== 'upcoming') {
      return NextResponse.json(
        { error: 'Tournament is not open for registration' },
        { status: 400 }
      );
    }
    
    // Check if tournament is full
    if (tournament.currentTeams >= tournament.maxTeams) {
      return NextResponse.json(
        { error: 'Tournament is full' },
        { status: 409 }
      );
    }
    
    // Check if user has already registered
    const existingRegistrations = await getRegistrations(tournamentId, userId);
    if (existingRegistrations.length > 0) {
      return NextResponse.json(
        { error: 'You have already registered for this tournament' },
        { status: 409 }
      );
    }
    
    // Create registration
    const registrationData = {
      tournamentId,
      userId,
      teamName,
      teamMembers,
      captain,
      contactInfo,
      status: 'registered', // Match the default from setup_database.sql
      paymentStatus: 'pending' // Use 'pending' which matches DB constraint
    };
    
    // Validate registration data
    const validationError = validateRegistration(registrationData);
    if (validationError) {
      return NextResponse.json(
        { error: validationError },
        { status: 400 }
      );
    }
    
    const registration = await createRegistration(registrationData);
    
    return NextResponse.json(
      { message: 'Registration successful', registration },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Error registering for tournament:', error);
    
    // Handle specific error types
    if (error.code === '23514' && error.message.includes('status_check')) {
      return NextResponse.json(
        { 
          error: 'Registration failed due to status constraint.',
          details: 'The database has a constraint on the status field.',
          message: error.message
        },
        { status: 400 } // Bad request
      );
    } else if (error.code === '23505') {
      // Unique constraint violation
      if (error.message.includes('players_username_key')) {
        return NextResponse.json(
          { 
            error: 'A player with this username already exists.',
            details: error.message 
          },
          { status: 409 } // Conflict status code
        );
      } else if (error.message.includes('unique_user_tournament') || error.message.includes('tournament_registrations_pkey')) {
        return NextResponse.json(
          { 
            error: 'You have already registered for this tournament.',
            details: error.message 
          },
          { status: 409 } // Conflict status code
        );
      }
    } else if (error.code === '23502' && error.message.includes('null value in column')) {
      // Handle null constraint errors
      return NextResponse.json(
        { 
          error: 'Missing required field in registration data.',
          details: error.message 
        },
        { status: 400 } // Bad request
      );
    } else if (error.status === 'success') {
      // If it's our special success case from the retry logic
      return NextResponse.json(
        { 
          message: error.message || 'Registration successful after retry.'
        },
        { status: 201 } // Created
      );
    }
    
    // Generic error response
    return NextResponse.json(
      { 
        error: error.message || 'Failed to register for tournament',
        details: error.code ? `Error code: ${error.code}` : undefined
      },
      { status: 500 }
    );
  }
}

/**
 * @swagger
 * /api/tournaments/{id}/register:
 *   get:
 *     description: Get all registrations for a tournament
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of registrations
 *       404:
 *         description: Tournament not found
 */
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Get authenticated user from NextAuth session
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }
    
    // Access params.id asynchronously to fix Next.js warning
    const tournamentId = await Promise.resolve(params.id);
    let userId = session.user.id || session.user.email || '';
    
    // Format userId as UUID if it's a MongoDB ObjectId
    if (userId.length === 24 && /^[0-9a-f]{24}$/i.test(userId)) {
      userId = `${userId.substr(0, 8)}-${userId.substr(8, 4)}-${userId.substr(12, 4)}-${userId.substr(16, 4)}-${userId.substr(20, 4)}`;
    }
    
    // Check if tournament exists
    const tournament = await getTournamentById(tournamentId);
    if (!tournament) {
      return NextResponse.json(
        { error: 'Tournament not found' },
        { status: 404 }
      );
    }
    
    // Get registrations
    const registrations = await getRegistrations(tournamentId, userId);
    
    return NextResponse.json({ registrations });
  } catch (error: any) {
    console.error('Error fetching registrations:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch registrations' },
      { status: 500 }
    );
  }
} 