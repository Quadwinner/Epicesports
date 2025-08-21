const { Resend } = require('resend');

// Initialize Resend
const resend = new Resend('re_YAFhJ4mC_15bi942LxJ5EFBZ7ThVGXQVa');

// Send to your verified email first
const verifiedEmail = 'shubhamkush012@gmail.com';

// Match credentials
const matchId = '123';
const password = '123';

// Simple email template
const emailTemplate = `
<h1>🏆 Match Credentials - EpicEsports</h1>

<p>Hello Player,</p>

<p>Your match credentials are ready!</p>

<h3>Match Details:</h3>
<ul>
  <li><strong>Match ID:</strong> ${matchId}</li>
  <li><strong>Password:</strong> ${password}</li>
</ul>

<p>Please use these credentials to join your match:</p>
<ul>
  <li>Enter the Match ID: <strong>${matchId}</strong></li>
  <li>Enter the Password: <strong>${password}</strong></li>
  <li>Join 10 minutes before match time</li>
  <li>Ensure stable internet connection</li>
</ul>

<p>Good luck and may the best team win! 🎯</p>

<p>EpicEsports Team</p>
`;

const textTemplate = `🏆 Match Credentials - EpicEsports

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

// Send test email
async function sendTestEmail() {
  console.log('🧪 Testing email delivery to verified address...');
  console.log(`📧 Sending to: ${verifiedEmail}`);
  
  try {
    const result = await resend.emails.send({
      from: 'onboarding@resend.dev',
      to: [verifiedEmail],
      subject: '🧪 Test: Match Credentials - EpicEsports',
      html: emailTemplate,
      text: textTemplate,
    });
    
    console.log('📊 Full API response:', JSON.stringify(result, null, 2));
    
    if (result && result.data && result.data.id) {
      console.log(`✅ Test email sent successfully! Message ID: ${result.data.id}`);
      console.log(`📧 Check your inbox at: ${verifiedEmail}`);
    } else if (result.error) {
      console.error(`❌ Test email failed:`, result.error);
    } else {
      console.log(`⚠️  Test email sent but no message ID returned`);
      console.log(`📊 Response:`, result);
    }
    
  } catch (error) {
    console.error(`❌ Exception while sending test email:`, error);
  }
}

// Run test
sendTestEmail();

