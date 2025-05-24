"use client";

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ensureAuthTables } from '@/lib/supabase-auth-migration';
import Link from 'next/link';

export default function MigrationPage() {
  const [userId, setUserId] = useState('');
  const [migrationResult, setMigrationResult] = useState<any>(null);
  const [schemaStatus, setSchemaStatus] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [schemaLoading, setSchemaLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Check schema status on load
  useEffect(() => {
    checkSchema();
  }, []);
  
  const checkSchema = async () => {
    setSchemaLoading(true);
    setError('');
    
    try {
      const response = await axios.get('/api/schema');
      setSchemaStatus(response.data);
    } catch (err: any) {
      console.error('Schema check error:', err);
      setError(err.response?.data?.error || err.message || 'An error occurred checking schema');
    } finally {
      setSchemaLoading(false);
    }
  };
  
  const handleCreateTables = async () => {
    setSchemaLoading(true);
    setError('');
    
    try {
      // Use the POST endpoint to create all required tables and functions
      const response = await axios.post('/api/schema');
      setSchemaStatus(response.data);
      
      if (response.data.success) {
        console.log('Tables created successfully!');
      } else {
        console.error('Failed to create some tables:', response.data);
        setError('Failed to create some tables. Check console for details.');
      }
    } catch (err: any) {
      console.error('Create tables error:', err);
      setError(err.response?.data?.error || err.message || 'An error occurred creating tables');
    } finally {
      setSchemaLoading(false);
    }
  };
  
  const handleMigrateUser = async () => {
    if (!userId) {
      setError('Please enter a user ID');
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      const response = await axios.post('/api/migration', { userId });
      setMigrationResult(response.data);
    } catch (err: any) {
      console.error('Migration error:', err);
      setError(err.response?.data?.error || err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };
  
  const handleMigrateAll = async () => {
    if (!confirm('Are you sure you want to migrate ALL users? This may take a while.')) {
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      const response = await axios.post('/api/migration', { migrateAll: true });
      setMigrationResult(response.data);
    } catch (err: any) {
      console.error('Migration error:', err);
      setError(err.response?.data?.error || err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">MongoDB to Supabase Migration</h1>
        <Link 
          href="/admin/migration/setup" 
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded flex items-center"
        >
          <span className="mr-2">Setup Guide</span>
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="8" x2="12" y2="16"></line>
            <line x1="8" y1="12" x2="16" y2="12"></line>
          </svg>
        </Link>
      </div>
      
      {/* Schema Status Section */}
      <div className="bg-slate-800 rounded-lg p-6 mb-8">
        <h2 className="text-xl font-bold mb-4">Supabase Schema Status</h2>
        
        <div className="flex flex-col md:flex-row gap-4 mb-4">
          <button
            onClick={checkSchema}
            disabled={schemaLoading}
            className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded transition-colors disabled:opacity-50"
          >
            {schemaLoading ? 'Checking...' : 'Check Schema'}
          </button>
          
          <button
            onClick={handleCreateTables}
            disabled={schemaLoading}
            className="bg-green-500 hover:bg-green-600 text-white px-6 py-2 rounded transition-colors disabled:opacity-50"
          >
            {schemaLoading ? 'Creating...' : 'Create Required Tables'}
          </button>
        </div>
        
        {schemaStatus && (
          <div className="mt-4">
            <h3 className="font-bold mb-2">Schema Status:</h3>
            <div className="grid grid-cols-2 gap-2 mb-4">
              <div className="bg-slate-700 p-3 rounded">
                <span className="font-semibold mr-2">Profiles Table:</span>
                <span className={schemaStatus.profiles ? "text-green-400" : "text-red-400"}>
                  {schemaStatus.profiles ? "✓ OK" : "✗ Missing"}
                </span>
              </div>
              <div className="bg-slate-700 p-3 rounded">
                <span className="font-semibold mr-2">Tournaments Table:</span>
                <span className={schemaStatus.tournaments ? "text-green-400" : "text-red-400"}>
                  {schemaStatus.tournaments ? "✓ OK" : "✗ Missing"}
                </span>
              </div>
              <div className="bg-slate-700 p-3 rounded">
                <span className="font-semibold mr-2">Registrations Table:</span>
                <span className={schemaStatus.registrations ? "text-green-400" : "text-red-400"}>
                  {schemaStatus.registrations ? "✓ OK" : "✗ Missing"}
                </span>
              </div>
              <div className="bg-slate-700 p-3 rounded">
                <span className="font-semibold mr-2">Auth Tables:</span>
                <span className="text-gray-300">Use Create Tables button to check</span>
              </div>
            </div>
          </div>
        )}
        
        <p className="text-gray-400 text-sm">
          Make sure all required tables exist in Supabase before migrating users.
        </p>
      </div>
      
      <div className="bg-slate-800 rounded-lg p-6 mb-8">
        <h2 className="text-xl font-bold mb-4">Migrate a Single User</h2>
        <div className="flex flex-col md:flex-row gap-4 mb-4">
          <input
            type="text"
            placeholder="MongoDB User ID"
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            className="bg-slate-700 text-white px-4 py-2 rounded focus:outline-none focus:ring-2 focus:ring-orange-500 flex-grow"
          />
          <button
            onClick={handleMigrateUser}
            disabled={loading}
            className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-2 rounded transition-colors disabled:opacity-50"
          >
            {loading ? 'Migrating...' : 'Migrate User'}
          </button>
        </div>
        <p className="text-gray-400 text-sm">Enter a MongoDB user ID (ObjectId) or email address</p>
      </div>
      
      <div className="bg-slate-800 rounded-lg p-6 mb-8">
        <h2 className="text-xl font-bold mb-4">Migrate All Users</h2>
        <button
          onClick={handleMigrateAll}
          disabled={loading}
          className="bg-red-500 hover:bg-red-600 text-white px-6 py-2 rounded transition-colors disabled:opacity-50"
        >
          {loading ? 'Migrating All Users...' : 'Migrate All Users'}
        </button>
        <p className="text-gray-400 text-sm mt-2">
          Warning: This will migrate all users from MongoDB to Supabase. This may take a while.
        </p>
      </div>
      
      {error && (
        <div className="bg-red-900 text-white p-4 rounded-lg mb-8">
          <h2 className="font-bold mb-2">Error</h2>
          <p>{error}</p>
        </div>
      )}
      
      {migrationResult && (
        <div className="bg-slate-800 rounded-lg p-6">
          <h2 className="text-xl font-bold mb-4">Migration Result</h2>
          <pre className="bg-slate-900 p-4 rounded overflow-auto max-h-96">
            {JSON.stringify(migrationResult, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
} 
 
 