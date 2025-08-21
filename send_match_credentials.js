const { Resend } = require('resend');

// Initialize Resend
const resend = new Resend('re_YAFhJ4mC_15bi942LxJ5EFBZ7ThVGXQVa');

// Email addresses to send to
const emailAddresses = [
  'e22cseu1432@bennett.edu.in',
  'sahithkumarpasupuleti.48@gmail.com', 
  'shubhamkush011112@gmail.com'
];

// Match credentials
const matchId = '123';
const password = '123';

// Email template
const emailTemplate = `
<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #1e293b; color: #ffffff; padding: 20px; border-radius: 10px;">
  <div style="text-align: center; margin-bottom: 30px;">
    <h1 style="color: #f97316; margin: 0;">🎮 EpicEsports</h1>
    <p style="color: #94a3b8; margin: 5px 0;">India's Premier Esports Platform</p>
  </div>
  
  <div style="background-color: #334155; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
    <h2 style="color: #f97316; margin-top: 0;">🏆 Match Credentials</h2>
    <p>Hello Player,</p>
    <p>Your match credentials are ready!</p>
    
    <div style="background-color: #475569; padding: 15px; border-radius: 6px; margin: 15px 0;">
      <p style="margin: 0;"><strong>🆔 Match ID:</strong> ${matchId}</p>
      <p style="margin: 5px 0 0 0;"><strong>🔑 Password:</strong> ${password}</p>
    </div>
    
    <p>Please use these credentials to join your match:</p>
    <ul style="color: #cbd5e1;">
      <li>Enter the Match ID: <strong>${matchId}</strong></li>
      <li>Enter the Password: <strong>${password}</strong></li>
      <li>Join 10 minutes before match time</li>
      <li>Ensure stable internet connection</li>
    </ul>
  </div>
  
  <div style="text-align: center; margin-top: 20px;">
    <a href="https://startup-bj6zy96r7-shubhams-projects-4a867368.vercel.app/tournaments" style="background-color: #f97316; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold;">
      View Tournament Details
    </a>
  </div>
  
  <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #475569; color: #94a3b8; font-size: 14px;">
    <p>Good luck and may the best team win! 🎯</p>
    <p>EpicEsports Team</p>
  </div>
</div>
`;

const textTemplate = `🏆 Match Credentials

Hello Player,

Your match credentials are ready!

Match ID: ${matchId}
Password: ${password}

Please use these credentials to join your match:
- Enter the Match ID: ${matchId}
- Enter the Password: ${password}
- Join 10 minutes before match time
- Ensure stable internet connection

Good luck and may the best team win! 🎯

EpicEsports Team`;

// Send emails
async function sendMatchCredentials() {
  console.log('🚀 Starting to send match credentials...');
  
  for (const email of emailAddresses) {
    try {
      console.log(`📧 Sending email to: ${email}`);
      
      const result = await resend.emails.send({
        from: 'onboarding@resend.dev',
        to: [email],
        subject: '🏆 Match Credentials - EpicEsports',
        html: emailTemplate,
        text: textTemplate,
      });
      
      console.log(`✅ Email sent successfully to ${email}:`, result.id);
      
    } catch (error) {
      console.error(`❌ Failed to send email to ${email}:`, error);
    }
    
    // Wait a bit between emails to avoid rate limiting
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  
  console.log('🎉 Email sending process completed!');
}

// Run the script
sendMatchCredentials().catch(console.error);

