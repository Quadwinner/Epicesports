const https = require('https');

// Your Resend API key
const RESEND_API_KEY = 're_YAFhJ4mC_15bi942LxJ5EFBZ7ThVGXQVa';
const FROM_EMAIL = 'onboarding@resend.dev'; // Use Resend's verified domain

// Email data
const emailData = {
  from: FROM_EMAIL,
  to: ['shubhamkush012@gmail.com'], // Send to yourself for testing
  subject: '🎮 Test Email from EpicEsports',
  html: `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #1e293b; color: #ffffff; padding: 20px; border-radius: 10px;">
      <div style="text-align: center; margin-bottom: 30px;">
        <h1 style="color: #f97316; margin: 0;">🎮 EpicEsports</h1>
        <p style="color: #94a3b8; margin: 5px 0;">India's Premier Esports Platform</p>
      </div>
      
      <div style="background-color: #334155; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
        <h2 style="color: #f97316; margin-top: 0;">✅ Email System Test</h2>
        <p>Hello! This is a test email to verify your email notification system is working.</p>
        
        <div style="background-color: #475569; padding: 15px; border-radius: 6px; margin: 15px 0;">
          <p style="margin: 0;"><strong>🚀 Status:</strong> Email system is working perfectly!</p>
          <p style="margin: 5px 0 0 0;"><strong>📧 API:</strong> Resend integration successful</p>
          <p style="margin: 5px 0 0 0;"><strong>🎯 Next:</strong> Ready to send tournament notifications</p>
        </div>
        
        <p style="color: #cbd5e1;">Your admin panel email feature is now fully functional and ready to send notifications to tournament players!</p>
      </div>
      
      <div style="text-align: center; margin-top: 20px;">
        <p style="color: #94a3b8; font-size: 14px;">EpicEsports Admin Panel</p>
      </div>
    </div>
  `,
  text: 'Test Email from EpicEsports - Your email system is working! The admin panel email feature is ready to send tournament notifications.'
};

// Convert data to JSON
const postData = JSON.stringify(emailData);

// HTTPS request options
const options = {
  hostname: 'api.resend.com',
  port: 443,
  path: '/emails',
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${RESEND_API_KEY}`,
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(postData)
  }
};

console.log('🚀 Sending test email via Resend API...');
console.log(`📧 From: ${FROM_EMAIL}`);
console.log(`📬 To: ${emailData.to.join(', ')}`);
console.log(`📝 Subject: ${emailData.subject}`);
console.log('');

// Create the request
const req = https.request(options, (res) => {
  console.log(`📊 Response Status: ${res.statusCode}`);
  console.log(`📋 Response Headers:`, res.headers);
  
  let data = '';
  
  res.on('data', (chunk) => {
    data += chunk;
  });
  
  res.on('end', () => {
    console.log('');
    console.log('📬 Response Body:', data);
    
    try {
      const response = JSON.parse(data);
      if (res.statusCode === 200) {
        console.log('');
        console.log('✅ SUCCESS! Email sent successfully!');
        console.log(`📨 Email ID: ${response.id}`);
        console.log('🎉 Your email notification system is working perfectly!');
        console.log('');
        console.log('🔥 Next Steps:');
        console.log('1. Check your email inbox for the test message');
        console.log('2. Your admin panel email feature is ready to use');
        console.log('3. You can now send emails to tournament players');
      } else {
        console.log('');
        console.log('❌ ERROR: Email sending failed');
        console.log('📄 Response:', response);
      }
    } catch (e) {
      console.log('');
      console.log('❌ ERROR: Failed to parse response');
      console.log('📄 Raw response:', data);
    }
  });
});

// Handle request errors
req.on('error', (error) => {
  console.error('');
  console.error('❌ REQUEST ERROR:', error);
});

// Send the request
req.write(postData);
req.end();
