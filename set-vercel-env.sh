#!/bin/bash

# Set Razorpay environment variables for production
echo "Setting Razorpay environment variables for production..."

# RAZORPAY_KEY_ID
echo "rzp_test_eNk8In2rHg21t5" | vercel env add RAZORPAY_KEY_ID production

# RAZORPAY_KEY_SECRET  
echo "GmOP4jg43YuYpsIYhQlbPkuc" | vercel env add RAZORPAY_KEY_SECRET production

# NEXT_PUBLIC_RAZORPAY_KEY_ID
echo "rzp_test_eNk8In2rHg21t5" | vercel env add NEXT_PUBLIC_RAZORPAY_KEY_ID production

echo "✅ All Razorpay environment variables added to production!"
echo "🚀 Triggering redeployment..."
