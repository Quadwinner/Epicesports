import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase';
import { sendEmail, EmailTemplates } from '@/lib/resend';

export async function POST(req: NextRequest) {
  try {
    // Check admin authentication
    const session = await getServerSession(authOptions);
    
    if (!session?.user || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
    }

    const { tournamentId, matchTime } = await req.json();

    if (!tournamentId) {
      return NextResponse.json({ error: 'Tournament ID is required' }, { status: 400 });
    }

    // Get tournament details
    const { data: tournament, error: tournamentError } = await supabaseAdmin
      .from('tournaments')
      .select('name, start_date')
      .eq('id', tournamentId)
      .single();

    if (tournamentError || !tournament) {
      return NextResponse.json({ error: 'Tournament not found' }, { status: 404 });
    }

    // Get players registered for this tournament
    const { data: tournamentPlayers, error: playersError } = await supabaseAdmin
      .from('registrations')
      .select('id, player_name, email')
      .eq('tournament_id', tournamentId)
      .in('status', ['pending', 'confirmed', 'registered']);

    if (playersError) {
      return NextResponse.json({ error: 'Failed to fetch players' }, { status: 500 });
    }

    if (!tournamentPlayers || tournamentPlayers.length === 0) {
      return NextResponse.json({ error: 'No registered players found' }, { status: 400 });
    }

    // Use match time or tournament start time
    const finalMatchTime = matchTime || new Date(tournament.start_date).toLocaleString();

    // Send match reminder emails
    const emailResults = [];
    let successCount = 0;
    let failureCount = 0;

    for (const player of tournamentPlayers) {
      try {
        // Create match reminder email
        const emailTemplate = EmailTemplates.matchReminder(
          player.player_name,
          tournament.name,
          finalMatchTime
        );

        // Send email
        const emailResult = await sendEmail({
          to: [player.email],
          subject: emailTemplate.subject,
          html: emailTemplate.html,
          text: emailTemplate.text
        });

        if (emailResult.success) {
          successCount++;
          emailResults.push({
            player: player.player_name,
            email: player.email,
            status: 'sent',
            messageId: emailResult.data?.id
          });
        } else {
          failureCount++;
          emailResults.push({
            player: player.player_name,
            email: player.email,
            status: 'failed',
            error: emailResult.error
          });
        }

      } catch (emailError) {
        failureCount++;
        console.error(`Failed to send match reminder to ${player.email}:`, emailError);
        emailResults.push({
          player: player.player_name,
          email: player.email,
          status: 'failed',
          error: emailError
        });
      }
    }

    // Store reminder log in database
    try {
      await supabaseAdmin
        .from('player_notifications')
        .insert({
          tournament_id: tournamentId,
          subject: `🏆 Match Starting Soon - ${tournament.name}`,
          message: `Match reminder sent for ${tournament.name} at ${finalMatchTime}`,
          sent_at: new Date().toISOString(),
          sent_by: session.user.id,
          status: 'match_reminder',
          players_count: successCount
        });
    } catch (logError) {
      console.error('Error logging match reminder:', logError);
    }

    return NextResponse.json({
      success: true,
      message: `Match reminders sent to ${successCount} players. ${failureCount} failed.`,
      tournament: tournament.name,
      matchTime: finalMatchTime,
      playersNotified: successCount,
      emailResults,
      stats: {
        total: tournamentPlayers.length,
        successful: successCount,
        failed: failureCount
      }
    });

  } catch (error) {
    console.error('Send match reminder API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
