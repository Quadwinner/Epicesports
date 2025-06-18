#!/bin/bash

# Set environment variables for Vercel deployment
echo "Setting up environment variables for Vercel..."

# Supabase Configuration
echo "https://cfgxshnrcogvosjukytk.supabase.co" | vercel env add NEXT_PUBLIC_SUPABASE_URL production --stdin
echo "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNmZ3hzaG5yY29ndm9zanVreXRrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDc1Njc0NDgsImV4cCI6MjA2MzE0MzQ0OH0.Qo55sX4NzalE-88oUOPcUu_afgucUst08QG5-QZSXXY" | vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY production --stdin
echo "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNmZ3hzaG5yY29ndm9zanVreXRrIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc0NzU2NzQ0OCwiZXhwIjoyMDYzMTQzNDQ4fQ.Z_0VseWqwHRwgKNDHIU1woGuPv8dubfBLQPJaNdg_hA" | vercel env add SUPABASE_SERVICE_ROLE_KEY production --stdin

# JWT Secret
echo "epic-esports-jwt-secret-2025-production" | vercel env add JWT_SECRET production --stdin

# NextAuth Configuration
echo "epic-esports-nextauth-secret-2025-production" | vercel env add NEXTAUTH_SECRET production --stdin
echo "https://startup-coajh6dl7-shubhams-projects-4a867368.vercel.app" | vercel env add NEXTAUTH_URL production --stdin

# Razorpay Configuration
echo "rzp_test_eNk8In2rHg21t5" | vercel env add RAZORPAY_KEY_ID production --stdin
echo "GmOP4jg43YuYpsIYhQlbPkuc" | vercel env add RAZORPAY_KEY_SECRET production --stdin
echo "rzp_test_eNk8In2rHg21t5" | vercel env add NEXT_PUBLIC_RAZORPAY_KEY_ID production --stdin

# Environment
echo "production" | vercel env add NODE_ENV production --stdin

echo "Environment variables setup complete!"
echo "Now deploying to Vercel..."

# Deploy
vercel --prod --yes 