"use client";

import React, { useState } from 'react';
import { motion } from 'framer-motion';

// Define the tournament type for TypeScript
type Tournament = {
  _id: string;
  name: string;
  game: string;
  registrationFee: number;
  teamSize: number;
  maxTeams: number;
  currentTeams: number;
};

// Define the component props
interface TournamentRegistrationFormProps {
  tournament: Tournament;
  onSuccess: () => void;
  onCancel: () => void;
}

// Component definition
export default function TournamentRegistrationForm({ 
  tournament, 
  onSuccess, 
  onCancel 
}: TournamentRegistrationFormProps) {
  
  // Form state
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    teamName: '',
    leaderName: '',
    leaderEmail: '',
    leaderPhone: '',
    teamMembers: Array(tournament.teamSize - 1).fill('').map(() => ({
      name: '',
      email: '',
      gameUsername: ''
    }))
  });
  
  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Call success callback
      onSuccess();
    } catch (error) {
      console.error('Registration error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
    >
      <div className="bg-dark-900 border border-neon-blue/30 rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-auto">
        <div className="p-6 flex justify-between items-center border-b border-neon-blue/20">
          <h3 className="text-xl font-bold text-white">Register for {tournament.name}</h3>
          <button
            onClick={onCancel}
            className="text-gray-400 hover:text-white"
          >
            &times;
          </button>
        </div>
        
        <div className="p-6">
          <div className="text-center mb-6">
            <p className="text-neon-blue">
              Registration Fee: {tournament.registrationFee === 0 ? 'Free' : `₹${tournament.registrationFee}`}
            </p>
          </div>
          
          <form onSubmit={handleSubmit}>
            {/* Step 1: Team Information */}
            {step === 1 && (
              <div>
                <div className="mb-4">
                  <label className="block text-white mb-2">Team Name</label>
                  <input
                    type="text"
                    className="w-full bg-dark-800 border border-neon-blue/30 rounded p-3 text-white"
                    value={formData.teamName}
                    onChange={(e) => setFormData({...formData, teamName: e.target.value})}
                    required
                  />
                </div>
                
                <div className="mt-8 flex justify-between">
                  <button
                    type="button"
                    onClick={onCancel}
                    className="px-6 py-3 bg-dark-800 text-white rounded"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="px-6 py-3 bg-neon-blue text-dark-900 rounded"
                  >
                    Continue
                  </button>
                </div>
              </div>
            )}
            
            {/* Step 2: Payment Information */}
            {step === 2 && (
              <div>
                <div className="text-center mb-6">
                  <h4 className="text-lg font-semibold mb-2">Confirm Registration</h4>
                  <p className="text-gray-400">
                    Click the button below to complete your registration
                  </p>
                </div>
                
                <div className="mt-8 flex justify-between">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="px-6 py-3 bg-dark-800 text-white rounded"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-3 bg-neon-blue text-dark-900 rounded"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? 'Processing...' : tournament.registrationFee === 0 ? 'Complete Registration' : 'Proceed to Payment'}
                  </button>
                </div>
              </div>
            )}
          </form>
        </div>
      </div>
    </motion.div>
  );
}