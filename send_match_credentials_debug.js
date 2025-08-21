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

// Simple email template (no complex HTML that might cause issues)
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

// Send emails with detailed debugging
async function sendMatchCredentials() {
  console.log('🚀 Starting to send match credentials...');
  console.log('📧 Using Resend API key:', 're_YAFhJ4mC_15bi942LxJ5EFBZ7ThVGXQVa');
  console.log('📧 From email:', 'onboarding@resend.dev');
  
  for (const email of emailAddresses) {
    try {
      console.log(`\n📧 Sending email to: ${email}`);
      
      const result = await resend.emails.send({
        from: 'onboarding@resend.dev',
        to: [email],
        subject: '🏆 Match Credentials - EpicEsports',
        html: emailTemplate,
        text: textTemplate,
      });
      
      console.log(`📊 Full API response:`, JSON.stringify(result, null, 2));
      
      if (result && result.id) {
        console.log(`✅ Email sent successfully to ${email}:`, result.id);
      } else {
        console.log(`⚠️  Email sent but no message ID returned to ${email}`);
        console.log(`📊 Response data:`, result);
      }
      
    } catch (error) {
      console.error(`❌ Failed to send email to ${email}:`);
      console.error(`   Error type:`, error.constructor.name);
      console.error(`   Error message:`, error.message);
      console.error(`   Full error:`, error);
      
      if (error.response) {
        console.error(`   Response status:`, error.response.status);
        console.error(`   Response data:`, error.response.data);
      }
    }
    
    // Wait a bit between emails to avoid rate limiting
    console.log(`⏳ Waiting 2 seconds before next email...`);
    await new Promise(resolve => setTimeout(resolve, 2000));
  }
  
  console.log('\n🎉 Email sending process completed!');
}

// Test Resend connection first
async function testResendConnection() {
  console.log('🧪 Testing Resend connection...');
  
  try {
    // Try to get domains to test connection
    const domains = await resend.domains.list();
    console.log('✅ Resend connection successful!');
    console.log('📊 Available domains:', domains);
  } catch (error) {
    console.error('❌ Resend connection failed:', error.message);
    console.error('   This might be why emails are not being delivered');
  }
}

// Run tests
async function main() {
  await testResendConnection();
  console.log('\n' + '='.repeat(50) + '\n');
  await sendMatchCredentials();
}

main().catch(console.error);

