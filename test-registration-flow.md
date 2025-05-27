# Tournament Registration & Payment System Test Guide

## System Overview

The tournament registration system now includes:
1. **Tournament Creation** with registration fee field
2. **Registration Process** with Razorpay payment integration
3. **Payment Verification** and status updates
4. **Free Tournament Support** (no payment required)

## Components Implemented

### 1. Tournament Creation Form
- **Location**: `src/app/tournaments/create/page.tsx`
- **Features**:
  - Registration Fee field added (₹ INR)
  - Form validation
  - Supports both free (₹0) and paid tournaments
  - Saves to Supabase database

### 2. Tournament Registration Form
- **Location**: `src/components/TournamentRegistrationForm.tsx`
- **Features**:
  - Multi-step registration process
  - Team information collection
  - Razorpay payment integration
  - Payment status handling
  - Supports free tournaments

### 3. Payment System
- **Razorpay Integration**: `src/lib/razorpay.ts`
- **Payment Hooks**: 
  - `src/hooks/useRazorpay.ts` (for tournaments)
  - `src/hooks/useEventRazorpay.ts` (for events)
- **API Endpoints**:
  - `src/app/api/payment/create-order/route.ts`
  - `src/app/api/payment/verify/route.ts`

### 4. Database Schema
- **Tournaments**: Includes `registration_fee` field
- **Registrations**: Includes `payment_status` and `payment_method` fields

## Testing Steps

### Test 1: Create Tournament with Registration Fee
1. Navigate to `http://localhost:3000/tournaments/create`
2. Fill in tournament details:
   - Name: "Test Tournament with Fee"
   - Game: "Valorant"
   - Registration Fee: "500" (₹500)
   - Set dates appropriately
3. Submit form
4. Verify tournament appears with fee displayed

### Test 2: Create Free Tournament
1. Navigate to `http://localhost:3000/tournaments/create`
2. Fill in tournament details:
   - Name: "Free Tournament Test"
   - Game: "BGMI"
   - Registration Fee: "0" (free)
3. Submit form
4. Verify tournament appears as "FREE"

### Test 3: Register for Paid Tournament
1. Navigate to tournament details page
2. Click "Register Now"
3. Fill in team information (3 steps)
4. On payment step, verify:
   - Registration fee is displayed
   - Razorpay payment options shown
   - "Proceed to Payment" button appears
5. Click submit - should open Razorpay checkout

### Test 4: Register for Free Tournament
1. Navigate to free tournament details page
2. Click "Register Now"
3. Fill in team information (3 steps)
4. On confirmation step, verify:
   - "Free tournament" message shown
   - "Submit Registration" button appears (not payment)
5. Submit - should complete registration immediately

### Test 5: Payment Flow (Test Mode)
1. Start registration for paid tournament
2. When Razorpay opens, use test card:
   - Card: 4111 1111 1111 1111
   - CVV: Any 3 digits
   - Expiry: Any future date
3. Complete payment
4. Verify:
   - Payment verification occurs
   - Registration status updates to "paid"
   - Confirmation message displayed

## Payment Methods Supported

- **UPI**: PhonePe, Google Pay, Paytm, etc.
- **Cards**: Credit/Debit cards
- **Net Banking**: All major banks
- **Wallets**: Paytm, Mobikwik, etc.
- **EMI**: For eligible amounts

## Configuration Required

### Environment Variables (.env.local)
```
RAZORPAY_KEY_ID=rzp_test_your_key_id
RAZORPAY_KEY_SECRET=your_secret_key
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_your_key_id
```

### Database Setup
- Tournaments table with `registration_fee` column
- Tournament_registrations table with payment fields
- Proper RLS policies configured

## Expected Behavior

### For Paid Tournaments (fee > 0):
1. Registration form shows fee amount
2. Payment gateway integration appears
3. Payment verification required
4. Status updates to "paid" after successful payment

### For Free Tournaments (fee = 0):
1. Registration form shows "FREE"
2. No payment gateway
3. Direct registration completion
4. Status updates to "free"

## Error Handling

### Payment Errors:
- Invalid card details
- Network issues
- Payment declined
- Signature verification failure

### Registration Errors:
- Tournament full
- Already registered
- Missing required fields
- Database connection issues

## Success Criteria

✅ Tournament creation with registration fee field
✅ Razorpay payment integration
✅ Payment verification system
✅ Free tournament support
✅ Database payment status tracking
✅ User-friendly payment UI
✅ Error handling and validation
✅ Mobile-responsive design

## Monitoring & Logs

Check browser console and server logs for:
- Payment order creation
- Payment verification
- Registration status updates
- Error messages
- API responses

## Production Checklist

- [ ] Replace test Razorpay keys with live keys
- [ ] Test with real payment methods
- [ ] Set up webhook for payment status updates
- [ ] Configure proper error notifications
- [ ] Test edge cases and error scenarios 