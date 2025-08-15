# Razorpay Live Payment Setup Instructions

## Current Payment Button Information
**Payment Button ID:** `pl_R5lYlQIFNwVwND`

## Step 1: Get Your Live Razorpay Keys

1. **Login to Razorpay Dashboard**
   - Go to https://dashboard.razorpay.com/
   - Login with your account credentials

2. **Navigate to API Keys**
   - Go to Settings → API Keys
   - Generate **Live API Keys** (not test keys)
   - You'll get:
     - **Key ID**: `rzp_live_xxxxxxxxxx`
     - **Key Secret**: `xxxxxxxxxx` (keep this secret!)

3. **Get Payment Button ID**
   - Go to Payment Pages → Payment Buttons
   - Find your payment button or create a new one
   - Copy the Payment Button ID (starts with `pl_`)

## Step 2: Update Environment Variables

### For Local Development (.env.local):
```bash
# Replace these with your actual live keys
RAZORPAY_KEY_ID=rzp_live_YOUR_ACTUAL_LIVE_KEY_ID
RAZORPAY_KEY_SECRET=YOUR_ACTUAL_LIVE_KEY_SECRET
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_live_YOUR_ACTUAL_LIVE_KEY_ID
RAZORPAY_PAYMENT_BUTTON_ID=pl_YOUR_ACTUAL_PAYMENT_BUTTON_ID
```

### For Production (Vercel Dashboard):
1. Go to your Vercel project dashboard
2. Settings → Environment Variables
3. Add these variables:
   ```
   RAZORPAY_KEY_ID=rzp_live_YOUR_ACTUAL_LIVE_KEY_ID
   RAZORPAY_KEY_SECRET=YOUR_ACTUAL_LIVE_KEY_SECRET
   NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_live_YOUR_ACTUAL_LIVE_KEY_ID
   RAZORPAY_PAYMENT_BUTTON_ID=pl_YOUR_ACTUAL_PAYMENT_BUTTON_ID
   ```

## Step 3: Test the Integration

### Using the Payment Demo Page:
1. Visit `/payment-demo` on your site
2. Test both payment button types:
   - Standard Razorpay button
   - Custom styled button
3. Start with small amounts (₹1-10)

### Using the Debug Console:
1. Visit `/debug/razorpay` 
2. Check configuration status
3. Test payment order creation
4. Verify environment variables

## Step 4: Integration Options

### Option 1: Standard Razorpay Payment Button
```jsx
import RazorpayPaymentButton from '@/components/RazorpayPaymentButton';

<RazorpayPaymentButton
  paymentButtonId="pl_R5lYlQIFNwVwND"
  amount={100000} // ₹1000 in paise
  currency="INR"
  description="Tournament Registration"
/>
```

### Option 2: Custom Styled Button
```jsx
import { CustomRazorpayButton } from '@/components/RazorpayPaymentButton';

<CustomRazorpayButton
  paymentButtonId="pl_R5lYlQIFNwVwND"
  amount={50000} // ₹500 in paise
  buttonText="Pay Tournament Fee"
  onSuccess={(response) => console.log('Success:', response)}
  onError={(error) => console.log('Error:', error)}
/>
```

### Option 3: Raw HTML (Your Original Code)
```html
<form>
  <script 
    src="https://checkout.razorpay.com/v1/payment-button.js" 
    data-payment_button_id="pl_R5lYlQIFNwVwND" 
    async>
  </script>
</form>
```

## Step 5: Security Considerations

1. **Never expose Key Secret**: Only use in server-side code
2. **Use HTTPS**: Always use secure connections for payments
3. **Verify Webhooks**: Set up webhook signature verification
4. **Test Thoroughly**: Test all payment scenarios before going live

## Step 6: Webhook Configuration

1. **In Razorpay Dashboard:**
   - Go to Settings → Webhooks
   - Add webhook URL: `https://yourdomain.com/api/webhooks/razorpay`
   - Select events: `payment.captured`, `payment.failed`
   - Generate webhook secret

2. **Add to Environment Variables:**
   ```bash
   RAZORPAY_WEBHOOK_SECRET=your_webhook_secret
   ```

## Step 7: Go Live Checklist

- [ ] Live API keys configured
- [ ] Payment button ID updated
- [ ] Webhooks configured and tested
- [ ] Small amount test payments successful
- [ ] Error handling tested
- [ ] User flow tested end-to-end
- [ ] Customer support process defined

## Common Issues and Solutions

### 401 Unauthorized Errors:
- Check if using live keys in production
- Verify no extra spaces/newlines in keys
- Ensure keys match the environment

### Payment Button Not Loading:
- Check CSP headers allow Razorpay domains
- Verify payment button ID is correct
- Check browser console for errors

### Ad Blocker Issues:
- Test with ad blockers disabled
- Use fallback payment methods
- Inform users about ad blocker conflicts

## Support

If you encounter issues:
1. Check `/debug/razorpay` for configuration status
2. Review browser console for errors
3. Check Vercel function logs
4. Contact Razorpay support for payment-specific issues

---

**Important:** Always test with small amounts first and never expose your secret keys publicly!
