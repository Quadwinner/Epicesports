#!/bin/bash

echo "Setting up Vercel environment variables..."

# Supabase Configuration
echo "https://cfgxshnrcogvosjukytk.supabase.co" | vercel env add NEXT_PUBLIC_SUPABASE_URL production
echo "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNmZ3hzaG5yY29ndm9zanVreXRrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDc1Njc0NDgsImV4cCI6MjA2MzE0MzQ0OH0.Qo55sX4NzalE-88oUOPcUu_afgucUst08QG5-QZSXXY" | vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY production
echo "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNmZ3hzaG5yY29ndm9zanVreXRrIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc0NzU2NzQ0OCwiZXhwIjoyMDYzMTQzNDQ4fQ.Z_0VseWqwHRwgKNDHIU1woGuPv8dubfBLQPJaNdg_hA" | vercel env add SUPABASE_SERVICE_ROLE_KEY production

# Authentication Secrets
echo "C58e9Mo1edYAEvI+Z4lvkxyWGMd1vLHgDWSytDYsVzQ=" | vercel env add JWT_SECRET production
echo "IUQmAUNzB0c0Yl/Qh9xg3NLl/reOAU0k0PjBmeCeJlw=" | vercel env add NEXTAUTH_SECRET production
echo "https://startup-8hy8zcvkg-shubhams-projects-4a867368.vercel.app" | vercel env add NEXTAUTH_URL production

# Environment
echo "production" | vercel env add NODE_ENV production

# Razorpay Configuration
echo "rzp_test_eNk8In2rHg21t5" | vercel env add RAZORPAY_KEY_ID production
echo "GmOP4jg43YuYpsIYhQlbPkuc" | vercel env add RAZORPAY_KEY_SECRET production
echo "rzp_test_eNk8In2rHg21t5" | vercel env add NEXT_PUBLIC_RAZORPAY_KEY_ID production

echo "Environment variables setup complete!"
echo "Now deploying to production..."

# Deploy to production
vercel --prod 