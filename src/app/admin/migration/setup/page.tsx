"use client";

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function MigrationSetupPage() {
  const router = useRouter();
  
  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-6">Supabase Migration Setup Guide</h1>
      
      <div className="bg-slate-800 rounded-lg p-6 mb-8">
        <h2 className="text-xl font-bold mb-4">Prerequisites</h2>
        <ul className="list-disc pl-5 space-y-2 text-slate-300">
          <li>A Supabase account and project</li>
          <li>Supabase API keys (URL and service role key)</li>
          <li>MongoDB connection string</li>
        </ul>
      </div>
      
      <div className="bg-slate-800 rounded-lg p-6 mb-8">
        <h2 className="text-xl font-bold mb-4">Step 1: Configure Environment Variables</h2>
        <p className="mb-4 text-slate-300">
          Ensure your .env.local file includes the following variables:
        </p>
        
        <div className="bg-slate-900 p-4 rounded overflow-auto mb-4">
          <pre className="text-green-400">
{`# Supabase configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# MongoDB configuration
MONGODB_URI=mongodb+srv://username:password@cluster0.example.mongodb.net/dbname
MONGODB_DB=dbname

# Next Auth configuration
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-nextauth-secret`}
          </pre>
        </div>
        
        <p className="text-amber-400 font-semibold">
          Note: Never expose your SUPABASE_SERVICE_ROLE_KEY in client-side code!
        </p>
      </div>
      
      <div className="bg-slate-800 rounded-lg p-6 mb-8">
        <h2 className="text-xl font-bold mb-4">Step 2: Set Up Supabase Schema</h2>
        <p className="mb-4 text-slate-300">
          You have two options to set up the required tables in Supabase:
        </p>
        
        <div className="space-y-4">
          <div className="bg-slate-700 p-4 rounded">
            <h3 className="text-lg font-semibold mb-2">Option 1: Using the Admin UI</h3>
            <p className="mb-2 text-slate-300">
              Go to the Migration page and use the "Create Required Tables" button:
            </p>
            <div className="flex justify-start">
              <button 
                onClick={() => router.push('/admin/migration')}
                className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded transition-colors"
              >
                Go to Migration Page
              </button>
            </div>
          </div>
          
          <div className="bg-slate-700 p-4 rounded">
            <h3 className="text-lg font-semibold mb-2">Option 2: Using the SQL Editor</h3>
            <p className="mb-2 text-slate-300">
              Open the Supabase SQL Editor and run the migration setup script:
            </p>
            <p className="mb-2 text-slate-300">
              The script is located at: <code className="bg-slate-900 px-2 py-1 rounded">src/sql/migration_setup.sql</code>
            </p>
            <div className="flex space-x-4">
              <Link 
                href="https://app.supabase.com/" 
                target="_blank"
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded transition-colors"
              >
                Open Supabase
              </Link>
            </div>
          </div>
        </div>
      </div>
      
      <div className="bg-slate-800 rounded-lg p-6 mb-8">
        <h2 className="text-xl font-bold mb-4">Step 3: Verify Schema and Migrate Users</h2>
        <p className="mb-4 text-slate-300">
          Go to the Migration page to verify your schema and start migrating users:
        </p>
        <div className="flex space-x-4">
          <button 
            onClick={() => router.push('/admin/migration')}
            className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded transition-colors"
          >
            Go to Migration Page
          </button>
        </div>
      </div>
      
      <div className="bg-slate-800 rounded-lg p-6 mb-8">
        <h2 className="text-xl font-bold mb-4">Troubleshooting</h2>
        
        <div className="space-y-4">
          <div className="p-3 border-l-4 border-amber-500 bg-slate-700 rounded-r">
            <h3 className="font-semibold">Invalid UUID Error</h3>
            <p className="text-slate-300">
              If you see "invalid input syntax for type uuid" errors, it means your MongoDB IDs aren't properly being converted to UUID format. 
              Make sure all your tables use UUID types for ID fields.
            </p>
          </div>
          
          <div className="p-3 border-l-4 border-amber-500 bg-slate-700 rounded-r">
            <h3 className="font-semibold">Table Does Not Exist</h3>
            <p className="text-slate-300">
              If you see "relation does not exist" errors, it means the required tables haven't been created. 
              Follow Step 2 to set up the schema.
            </p>
          </div>
          
          <div className="p-3 border-l-4 border-amber-500 bg-slate-700 rounded-r">
            <h3 className="font-semibold">Foreign Key Constraint Violation</h3>
            <p className="text-slate-300">
              If you see "violates foreign key constraint" errors, it usually means you're trying to reference a record that doesn't exist.
              This often happens when tournament IDs aren't properly converted from MongoDB to Supabase.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
} 
 
 