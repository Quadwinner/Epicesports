-- Create the notifications table for storing email logs
CREATE TABLE IF NOT EXISTS public.player_notifications (
    id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    player_id text,
    player_email text NOT NULL,
    player_name text,
    subject text NOT NULL,
    message text NOT NULL,
    tournament_id uuid,
    sent_at timestamp with time zone DEFAULT now(),
    sent_by text,
    status text DEFAULT 'sent',
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.player_notifications ENABLE ROW LEVEL SECURITY;

-- Create policy to allow all operations
CREATE POLICY "Allow all operations on player_notifications"
    ON public.player_notifications
    FOR ALL
    USING (true)
    WITH CHECK (true);

-- Grant permissions
GRANT ALL ON public.player_notifications TO authenticated;
GRANT ALL ON public.player_notifications TO anon;

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_player_notifications_email ON public.player_notifications(player_email);
CREATE INDEX IF NOT EXISTS idx_player_notifications_tournament ON public.player_notifications(tournament_id);
CREATE INDEX IF NOT EXISTS idx_player_notifications_sent_at ON public.player_notifications(sent_at);

-- Verification query
SELECT 'player_notifications table created successfully!' AS result;
