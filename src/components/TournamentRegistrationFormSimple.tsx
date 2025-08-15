'use client';

import React, { useState } from 'react';

interface Tournament {
  id: string;
  name: string;
  registrationFee?: number;
  teamSize?: number;
}

interface TournamentRegistrationFormProps {
  tournament: Tournament;
  onSuccess: () => void;
  onCancel: () => void;
}

export default function TournamentRegistrationFormSimple({ 
  tournament, 
  onSuccess, 
  onCancel 
}: TournamentRegistrationFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    teamName: '',
    leaderName: '',
    leaderEmail: '',
    leaderPhone: '',
    members: [] as string[]
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      // Step 1: Register for tournament
      console.log('🎮 Starting tournament registration...');
      const registrationResponse = await fetch('/api/tournaments/registration', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tournamentId: tournament.id,
          ...formData
        }),
      });

      const registrationResult = await registrationResponse.json();
      
      if (!registrationResponse.ok) {
        throw new Error(registrationResult.error || 'Registration failed');
      }

      // Step 2: Handle payment if required
      if ((tournament?.registrationFee || 0) > 0) {
        console.log('💳 Processing payment...');
        
        // Load Razorpay script
        if (!window.Razorpay) {
          const script = document.createElement('script');
          script.src = 'https://checkout.razorpay.com/v1/checkout.js';
          script.async = true;
          document.body.appendChild(script);
          await new Promise(resolve => script.onload = resolve);
        }

        // Simple payment options
        const options = {
          key: 'rzp_test_eNk8In2rHg21t5',
          amount: (tournament.registrationFee || 0) * 100,
          currency: 'INR',
          name: 'EpicEsports',
          description: `Registration for ${tournament.name}`,
          handler: function (response: any) {
            console.log('✅ Payment successful!', response);
            onSuccess();
          },
          prefill: {
            name: formData.leaderName,
            email: formData.leaderEmail,
            contact: formData.leaderPhone
          },
          theme: {
            color: '#3B82F6'
          },
          modal: {
            ondismiss: function() {
              console.log('❌ Payment cancelled by user');
              setIsSubmitting(false);
            }
          }
        };

        const rzp = new window.Razorpay(options);
        rzp.open();
      } else {
        // Free tournament - complete immediately
        console.log('✅ Free tournament registration completed');
        onSuccess();
      }

    } catch (error: any) {
      console.error('Registration error:', error);
      setError(error.message || 'Registration failed');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-dark-800 rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-white">
            Register for {tournament.name}
          </h2>
          <button
            onClick={onCancel}
            className="text-gray-400 hover:text-white text-2xl font-bold"
          >
            ×
          </button>
        </div>

      {error && (
        <div className="bg-red-500/20 border border-red-500 text-red-500 p-4 rounded-lg mb-6">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Team Name *
          </label>
          <input
            type="text"
            required
            value={formData.teamName}
            onChange={(e) => setFormData({...formData, teamName: e.target.value})}
            className="w-full px-4 py-3 bg-dark-700 border border-gray-600 rounded-lg text-white"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Team Leader Name *
          </label>
          <input
            type="text"
            required
            value={formData.leaderName}
            onChange={(e) => setFormData({...formData, leaderName: e.target.value})}
            className="w-full px-4 py-3 bg-dark-700 border border-gray-600 rounded-lg text-white"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Email *
          </label>
          <input
            type="email"
            required
            value={formData.leaderEmail}
            onChange={(e) => setFormData({...formData, leaderEmail: e.target.value})}
            className="w-full px-4 py-3 bg-dark-700 border border-gray-600 rounded-lg text-white"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Phone Number *
          </label>
          <input
            type="tel"
            required
            value={formData.leaderPhone}
            onChange={(e) => setFormData({...formData, leaderPhone: e.target.value})}
            className="w-full px-4 py-3 bg-dark-700 border border-gray-600 rounded-lg text-white"
          />
        </div>

        {(tournament?.registrationFee || 0) > 0 && (
          <div className="bg-blue-500/20 border border-blue-500 p-4 rounded-lg">
            <p className="text-blue-400">
              Registration Fee: ₹{tournament.registrationFee}
            </p>
          </div>
        )}

        <div className="flex gap-4">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 py-3 px-6 border border-gray-600 text-gray-300 rounded-lg hover:bg-dark-700 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex-1 py-3 px-6 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {isSubmitting ? 'Processing...' : 
             (tournament?.registrationFee || 0) > 0 ? `Pay ₹${tournament.registrationFee}` : 'Register'}
          </button>
        </div>
      </form>
      </div>
    </div>
  );
}

declare global {
  interface Window {
    Razorpay: any;
  }
}
