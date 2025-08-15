import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

const hostTournamentSchema = z.object({
  tournamentName: z.string().min(1, 'Tournament name is required'),
  game: z.string().min(1, 'Game selection is required'),
  prize: z.string().min(1, 'Prize pool is required'),
  entryFee: z.string().min(1, 'Entry fee is required'),
  maxTeams: z.string().min(1, 'Maximum teams is required'),
  startDate: z.string().min(1, 'Start date is required'),
  description: z.string().min(1, 'Description is required'),
  rules: z.string().optional(),
  contactEmail: z.string().email('Valid email is required'),
  organizerName: z.string().min(1, 'Organizer name is required'),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const result = hostTournamentSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: 'Invalid form data', details: result.error.format() },
        { status: 400 }
      );
    }

    const tournamentData = result.data;

    // Log the tournament proposal (in a real app, save to database)
    console.log('Tournament hosting proposal received:', {
      name: tournamentData.tournamentName,
      game: tournamentData.game,
      organizer: tournamentData.organizerName,
      email: tournamentData.contactEmail,
      prize: tournamentData.prize,
      timestamp: new Date().toISOString(),
    });

    // In a real implementation, you would:
    // 1. Save the proposal to the database
    // 2. Send an email notification to admins
    // 3. Send a confirmation email to the organizer
    // 4. Create a review workflow

    return NextResponse.json({
      success: true,
      message: 'Tournament proposal submitted successfully. We will review it and contact you within 48 hours.',
    });

  } catch (error) {
    console.error('Error in host-tournament API:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
