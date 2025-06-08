import GoogleProvider from 'next-auth/providers/google';
import CredentialsProvider from 'next-auth/providers/credentials';
import { NextAuthOptions } from 'next-auth';
import { supabase } from './supabase';

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
    }),
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        try {
          console.log(`Attempting login for: ${credentials.email}`);
          
          // Check if user exists in Supabase Auth
          const { data, error } = await supabase.auth.signInWithPassword({
            email: credentials.email,
            password: credentials.password,
          });
          
          if (error) {
            console.log('Supabase Auth login failed:', error.message);
            return null;
          }
          
          if (!data.user) {
            console.log('No user returned from Supabase Auth');
            return null;
          }
          
          console.log('Supabase Auth login successful, retrieving profile data');
          
          // First try player_profiles as that's the main profiles table we're using
          const { data: playerProfileData, error: playerProfileError } = await supabase
            .from('player_profiles')
            .select('*')
            .or(`user_id.eq.${data.user.id},email.eq.${data.user.email}`)
            .single();
          
          if (!playerProfileError && playerProfileData) {
            console.log('Found user in player_profiles table');
            return {
              id: data.user.id,
              name: playerProfileData.display_name || playerProfileData.username || data.user.email?.split('@')[0] || 'User',
              email: data.user.email,
              role: playerProfileData.role || 'member',
              image: playerProfileData.avatar_url || ''
            };
          }
          
          // If not found in player_profiles, try profiles
          const { data: profileData, error: profileError } = await supabase
            .from('profiles')
            .select('*')
            .eq('user_id', data.user.id)
            .single();
          
          if (!profileError && profileData) {
            console.log('Found user in profiles table');
            return {
              id: data.user.id,
              name: profileData.display_name || profileData.username || data.user.email?.split('@')[0] || 'User',
              email: data.user.email,
              role: profileData.role || 'member',
              image: profileData.avatar_url || ''
            };
          }
          
          // If no profile found, reject the login - user must register first
          console.log('No profile found for authenticated user - registration required');
          return null;
        } catch (error) {
          console.error('Error in credential authorization:', error);
          return null;
        }
      }
    })
  ],
  callbacks: {
    async jwt({ token, user, account }) {
      if (user) {
        token.role = user.role || 'member';
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.role = token.role as string | undefined;
        session.user.id = token.id as string;
      }
      return session;
    },
    async signIn({ user, account, profile }) {
      // For Google OAuth, check if user has completed registration
      if (account?.provider === 'google') {
        try {
          // Check if user exists in our profile tables
          const { data: playerProfile } = await supabase
            .from('player_profiles')
            .select('*')
            .eq('email', user.email)
            .single();
          
          if (!playerProfile) {
            // User hasn't completed registration, redirect to registration
            console.log('Google user needs to complete registration');
            return '/register?oauth=google&email=' + encodeURIComponent(user.email || '');
          }
        } catch (error) {
          console.error('Error checking Google user profile:', error);
          return false;
        }
      }
      return true;
    },
  },
  pages: {
    signIn: '/login',
    error: '/login', // Custom error page
  },
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  debug: process.env.NODE_ENV === 'development',
  secret: process.env.NEXTAUTH_SECRET,
}; 