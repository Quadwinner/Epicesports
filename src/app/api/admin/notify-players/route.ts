import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase';
import { sendEmail, EmailTemplates } from '@/lib/resend';

export async function POST(req: NextRequest) {
  try {
    // Check if supabaseAdmin is available
    if (!supabaseAdmin) {
      return NextResponse.json({ error: 'Database configuration error' }, { status: 500 });
    }

    // Check admin authentication
    const session = await getServerSession(authOptions);
    
    if (!session?.user || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
    }

    const { tournamentId, subject, message, sendToAll } = await req.json();

    if (!subject || !message) {
      return NextResponse.json({ error: 'Subject and message are required' }, { status: 400 });
    }

    let players: { id: string; name: string; email: string }[] = [];

    if (sendToAll) {
      // Get all registered players
      const { data: allPlayers, error } = await supabaseAdmin
        .from('player_profiles')
        .select(`
          id,
          display_name,
          username,
          user_auth!inner(email)
        `)
        .not('user_auth.email', 'is', null);

      players = allPlayers?.map(p => ({
        id: p.id,
        name: p.display_name || p.username,
        email: p.user_auth?.[0]?.email
      })) || [];

    } else if (tournamentId) {
      // Get players registered for specific tournament
      const { data: tournamentPlayers, error } = await supabaseAdmin
        .from('registrations')
        .select(`
          id,
          player_name,
          email,
          tournaments!inner(name)
        `)
        .eq('tournament_id', tournamentId)
        .in('status', ['pending', 'confirmed', 'registered']);

      players = tournamentPlayers?.map(p => ({
        id: p.id,
        name: p.player_name,
        email: p.email
      })) || [];
    }

    if (players.length === 0) {
      return NextResponse.json({ error: 'No players found to notify' }, { status: 400 });
    }

    // Store notifications in database for now (you can implement actual email later)
    const notifications = players.map(player => ({
      player_id: player.id,
      player_email: player.email,
      player_name: player.name,
      subject,
      message,
      tournament_id: tournamentId || null,
      sent_at: new Date().toISOString(),
      sent_by: session.user?.id || 'admin',
      status: 'sent'
    }));

    // Create notifications table if it doesn't exist
    try {
      await supabaseAdmin.rpc('exec', {
        sql: `
          CREATE TABLE IF NOT EXISTS player_notifications (
            id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
            player_id text,
            player_email text,
            player_name text,
            subject text,
            message text,
            tournament_id uuid,
            sent_at timestamp with time zone DEFAULT now(),
            sent_by text,
            status text DEFAULT 'sent',
            created_at timestamp with time zone DEFAULT now()
          );
        `
      });
    } catch (createError) {
      console.log('Notifications table may already exist');
    }

    // Insert notifications
    const { data: insertedNotifications, error: insertError } = await supabaseAdmin
      .from('player_notifications')
      .insert(notifications)
      .select();

    if (insertError) {
      console.error('Error inserting notifications:', insertError);
      return NextResponse.json({ error: 'Failed to send notifications' }, { status: 500 });
    }

    // Send actual emails using Resend
    const emailResults = [];
    let successCount = 0;
    let failureCount = 0;

    for (const player of players) {
      try {
        // Get tournament name if applicable
        let tournamentName = '';
        if (tournamentId) {
          const { data: tournament } = await supabaseAdmin
            .from('tournaments')
            .select('name')
            .eq('id', tournamentId)
            .single();
          tournamentName = tournament?.name || 'Tournament';
        }

        // Create email template
        const emailTemplate = EmailTemplates.customNotification(
          player.name,
          subject,
          message,
          tournamentName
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
            player: player.name,
            email: player.email,
            status: 'sent',
            messageId: (emailResult.data as any)?.id || 'unknown'
          });
        } else {
          failureCount++;
          emailResults.push({
            player: player.name,
            email: player.email,
            status: 'failed',
            error: emailResult.error
          });
        }

      } catch (emailError) {
        failureCount++;
        console.error(`Failed to send email to ${player.email}:`, emailError);
        emailResults.push({
          player: player.name,
          email: player.email,
          status: 'failed',
          error: emailError
        });
      }
    }

    return NextResponse.json({
      success: true,
      message: `Emails sent to ${successCount} players. ${failureCount} failed.`,
      playersNotified: successCount,
      emailResults,
      stats: {
        total: players.length,
        successful: successCount,
        failed: failureCount
      },
      notifications: insertedNotifications
    });

  } catch (error) {
    console.error('Notify players API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
