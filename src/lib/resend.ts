import { Resend } from 'resend';

// Initialize Resend with API key from environment, with fallback for build time
const resend = new Resend(process.env.RESEND_API_KEY || 'dummy-key-for-build');

export interface SendEmailOptions {
  to: string[];
  subject: string;
  html?: string;
  text?: string;
  from?: string;
}

export async function sendEmail(options: SendEmailOptions) {
  try {
    // Check if we have a valid API key
    if (!process.env.RESEND_API_KEY || process.env.RESEND_API_KEY === 'dummy-key-for-build') {
      console.warn('Resend API key not configured - email sending disabled');
      return { success: false, error: 'Email service not configured' };
    }

    const fromEmail = options.from || process.env.FROM_EMAIL || 'noreply@epicesports.com';
    
    const data = await resend.emails.send({
      from: fromEmail,
      to: options.to,
      subject: options.subject,
      html: options.html,
      text: options.text,
    });

    console.log('Email sent successfully:', data);
    return { success: true, data };
  } catch (error) {
    console.error('Failed to send email:', error);
    return { success: false, error };
  }
}

// Email templates for different types of notifications
export const EmailTemplates = {
  matchReminder: (playerName: string, tournamentName: string, matchTime: string) => ({
    subject: `🏆 Match Starting Soon - ${tournamentName}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #1e293b; color: #ffffff; padding: 20px; border-radius: 10px;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #f97316; margin: 0;">🎮 EpicEsports</h1>
          <p style="color: #94a3b8; margin: 5px 0;">India's Premier Esports Platform</p>
        </div>
        
        <div style="background-color: #334155; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
          <h2 style="color: #f97316; margin-top: 0;">⏰ Match Reminder</h2>
          <p>Hello <strong>${playerName}</strong>,</p>
          <p>Your match for <strong>${tournamentName}</strong> is starting soon!</p>
          
          <div style="background-color: #475569; padding: 15px; border-radius: 6px; margin: 15px 0;">
            <p style="margin: 0;"><strong>🕐 Match Time:</strong> ${matchTime}</p>
            <p style="margin: 5px 0 0 0;"><strong>🏆 Tournament:</strong> ${tournamentName}</p>
          </div>
          
          <p>Please make sure to:</p>
          <ul style="color: #cbd5e1;">
            <li>Join the tournament lobby 10 minutes early</li>
            <li>Check your equipment and internet connection</li>
            <li>Have your game client ready</li>
          </ul>
        </div>
        
        <div style="text-align: center; margin-top: 20px;">
          <a href="http://localhost:3000/tournaments" style="background-color: #f97316; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold;">
            View Tournament Details
          </a>
        </div>
        
        <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #475569; color: #94a3b8; font-size: 14px;">
          <p>Good luck and may the best team win! 🎯</p>
          <p>EpicEsports Team</p>
        </div>
      </div>
    `,
    text: `🏆 Match Starting Soon - ${tournamentName}\n\nHello ${playerName},\n\nYour match for ${tournamentName} is starting at ${matchTime}.\n\nPlease join the tournament lobby 10 minutes early and make sure your equipment is ready.\n\nGood luck!\n\nEpicEsports Team`
  }),

  customNotification: (playerName: string, subject: string, message: string, tournamentName?: string) => ({
    subject,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #1e293b; color: #ffffff; padding: 20px; border-radius: 10px;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #f97316; margin: 0;">🎮 EpicEsports</h1>
          <p style="color: #94a3b8; margin: 5px 0;">India's Premier Esports Platform</p>
        </div>
        
        <div style="background-color: #334155; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
          <h2 style="color: #f97316; margin-top: 0;">📧 ${subject}</h2>
          <p>Hello <strong>${playerName}</strong>,</p>
          
          ${tournamentName ? `<p style="color: #94a3b8; margin-bottom: 20px;">Regarding: <strong>${tournamentName}</strong></p>` : ''}
          
          <div style="background-color: #475569; padding: 15px; border-radius: 6px; margin: 15px 0; line-height: 1.6;">
            ${message.replace(/\n/g, '<br>')}
          </div>
        </div>
        
        <div style="text-align: center; margin-top: 20px;">
          <a href="http://localhost:3000/member" style="background-color: #f97316; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold;">
            View Dashboard
          </a>
        </div>
        
        <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #475569; color: #94a3b8; font-size: 14px;">
          <p>EpicEsports Team</p>
        </div>
      </div>
    `,
    text: `${subject}\n\nHello ${playerName},\n\n${tournamentName ? `Regarding: ${tournamentName}\n\n` : ''}${message}\n\nEpicEsports Team`
  })
};

export default resend;

