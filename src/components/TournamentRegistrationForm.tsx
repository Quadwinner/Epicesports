"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import { useSession } from 'next-auth/react';
import { useRazorpay } from '@/hooks/useRazorpay';
import { motion, AnimatePresence } from 'framer-motion';

type TeamMember = {
  name: string;
  email: string;
  gameId: string;
};

type Tournament = {
  _id?: string;
  id?: string;
  name: string;
  game: string;
  teamSize: number;
  registrationFee: number;
  status?: string;
};

type RegistrationFormProps = {
  tournament: Tournament;
  onClose: () => void;
  onSuccess: () => void;
};

export default function TournamentRegistrationForm({ tournament, onClose, onSuccess }: RegistrationFormProps) {
  const router = useRouter();
  const { data: session } = useSession();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState(1);
  const [registrationId, setRegistrationId] = useState<string | null>(null);
  const [paymentStatus, setPaymentStatus] = useState<'pending' | 'processing' | 'success' | 'failed' | null>(null);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  // Razorpay integration with improved error handling
  const { makePayment, isLoading: isPaymentLoading } = useRazorpay({
    onSuccess: (paymentData) => {
      console.log('Payment successful:', paymentData);
      setPaymentStatus('success');
      setIsSubmitting(false);
      
      // Show success message
      alert('✅ Registration and payment completed successfully!');
      onSuccess();
    },
    onError: (error) => {
      console.error('Payment failed:', error);
      setPaymentStatus('failed');
      setPaymentError(error);
      setIsSubmitting(false);
      
      // Show error message
      alert(`❌ Payment failed: ${error}\n\nYour registration has been cancelled. Please try again.`);
    },
    onDismiss: () => {
      console.log('Payment dismissed by user');
      setPaymentStatus('failed');
      setIsSubmitting(false);
      // The registration will be automatically cancelled via the hook's cancelRegistration function
    },
  });
  
  // Form data
  const [teamName, setTeamName] = useState('');
  const [teamLeader, setTeamLeader] = useState({
    name: '',
    email: '',
    phone: '',
    gameId: '',
  });
  const [members, setMembers] = useState<TeamMember[]>(
    Array(tournament.teamSize - 1).fill(0).map(() => ({ 
      name: '', 
      email: '', 
      gameId: '' 
    }))
  );
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  
  const updateMember = (index: number, field: keyof TeamMember, value: string) => {
    const updatedMembers = [...members];
    updatedMembers[index] = { ...updatedMembers[index], [field]: value };
    setMembers(updatedMembers);
  };
  
  const validateStep1 = () => {
    if (!teamName.trim()) {
      setError('Team name is required');
      return false;
    }
    
    if (!teamLeader.name.trim() || !teamLeader.email.trim() || !teamLeader.phone.trim() || !teamLeader.gameId.trim()) {
      setError('All team leader fields are required');
      return false;
    }
    
    if (!/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(teamLeader.email)) {
      setError('Please enter a valid email for team leader');
      return false;
    }
    
    setError(null);
    return true;
  };
  
  const validateStep2 = () => {
    for (let i = 0; i < members.length; i++) {
      const member = members[i];
      if (!member.name.trim() || !member.email.trim() || !member.gameId.trim()) {
        setError(`All fields are required for Team Member ${i + 1}`);
        return false;
      }
      
      if (!/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(member.email)) {
        setError(`Please enter a valid email for Team Member ${i + 1}`);
        return false;
      }
    }
    
    setError(null);
    return true;
  };
  
  const validateStep3 = () => {
    if (!agreedToTerms) {
      setError('You must agree to the terms and conditions');
      return false;
    }
    
    setError(null);
    return true;
  };
  
  const handleNextStep = () => {
    if (step === 1 && validateStep1()) {
      setStep(2);
    } else if (step === 2 && validateStep2()) {
      setStep(3);
    }
  };
  
  const handlePrevStep = () => {
    if (step > 1) {
      setStep(step - 1);
      setError(null);
    }
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate all fields before submission
    if (step === 3) {
      if (!validateStep1() || !validateStep2() || !validateStep3()) {
        // If any validation fails, don't proceed
        return;
      }
    }
    
    // Filter out empty team members (in case any weren't properly filled out)
    const filteredMembers = members.filter(member => 
      member.name.trim() !== '' && 
      member.email.trim() !== '' && 
      member.gameId.trim() !== ''
    );
    
    // Check if we have the right number of team members
    if (filteredMembers.length < tournament.teamSize - 1) {
      setError(`You need to add ${tournament.teamSize - 1} team members (excluding team leader)`);
      return;
    }
    
    setIsSubmitting(true);
    setError(null);
    setPaymentStatus('pending');
    setPaymentError(null);

    // Check if user is authenticated with NextAuth
    if (!session || !session.user) {
      setError('You must be logged in to register for tournaments');
      setIsSubmitting(false);
      return;
    }

    try {
      const tournamentId = tournament._id || tournament.id;
      
      if (!tournamentId) {
        throw new Error('Tournament ID is missing or invalid');
      }

      console.log('Tournament ID used for registration:', tournamentId);
      
      // Structure the registration data for Supabase
      const registrationData = {
        tournamentId,
        userId: session.user.id || session.user.email,
        teamName,
        teamMembers: filteredMembers,
        captain: {
          name: teamLeader.name,
          email: teamLeader.email,
          phone: teamLeader.phone,
          gameId: teamLeader.gameId
        },
        contactInfo: {
          email: teamLeader.email,
          phone: teamLeader.phone
        },
        // Include payment info
        paymentStatus: tournament.registrationFee > 0 ? 'pending' : 'free',
        paymentMethod: tournament.registrationFee > 0 ? 'razorpay' : 'none',
        transactionId: '',
        // Terms agreement
        agreedToTerms
      };
      
      console.log('Registration data being submitted:', registrationData);
      console.log('Team members count:', filteredMembers.length);

      // Create registration first with increased timeout
      try {
        const response = await axios.post(
          `/api/tournaments/${tournamentId}/register`,
          registrationData,
          { timeout: 20000 } // 20 second timeout
        );

        const newRegistrationId = response.data.registration?.id;
        const requiresPayment = response.data.requiresPayment;
        const registrationAmount = response.data.amount;

        setRegistrationId(newRegistrationId);

        // If there's a registration fee, initiate payment
        if (requiresPayment && registrationAmount > 0) {
          if (!newRegistrationId) {
            throw new Error('Registration ID not received');
          }
          
          console.log('Registration created in pending state. Initiating payment...');
          setPaymentStatus('processing');
          
          // Use Razorpay for payment with better error handling
          try {
            await makePayment({
              amount: registrationAmount,
              tournamentId,
              teamName,
              registrationId: newRegistrationId,
              description: `${tournament.name} - ${teamName}`,
            });
          } catch (paymentError: any) {
            console.error('Payment initialization error:', paymentError);
            setPaymentStatus('failed');
            setPaymentError(paymentError.message || 'Failed to initialize payment');
            setIsSubmitting(false);
            // The payment hook will handle cancellation of the registration
          }
        } else {
          // Free tournament, registration complete
          console.log('Free tournament registration completed successfully');
          setPaymentStatus('success');
          setIsSubmitting(false);
          onSuccess();
        }
      } catch (registrationError: any) {
        console.error('Registration error:', registrationError);
        
        // Provide more detailed error information
        let errorMessage = 'Failed to register for tournament';
        
        if (registrationError.response) {
          // Server responded with error
          const responseData = registrationError.response.data;
          
          if (responseData.error === 'You are already registered for this tournament') {
            errorMessage = 'You are already registered for this tournament';
          } else if (responseData.error === 'Tournament is full') {
            errorMessage = 'This tournament is already full';
          } else if (responseData.error) {
            errorMessage = responseData.error;
          }
        } else if (registrationError.message) {
          errorMessage = registrationError.message;
        }
        
        setError(errorMessage);
        setPaymentStatus('failed');
        setIsSubmitting(false);
      }
    } catch (error: any) {
      console.error('Form submission error:', error);
      setError(error.message || 'An unexpected error occurred');
      setPaymentStatus('failed');
      setIsSubmitting(false);
    }
  };
  
  // Add a payment status indicator in the UI
  const renderPaymentStatus = () => {
    if (!paymentStatus) return null;
    
    switch (paymentStatus) {
      case 'pending':
        return (
          <div className="text-yellow-500 font-medium">
            Preparing payment...
          </div>
        );
      case 'processing':
        return (
          <div className="text-blue-500 font-medium">
            Processing payment. Please do not close this window.
          </div>
        );
      case 'success':
        return (
          <div className="text-green-500 font-medium">
            Payment successful! Your registration is complete.
          </div>
        );
      case 'failed':
        return (
          <div className="text-red-500 font-medium">
            Payment failed: {paymentError || 'Unknown error'}. Please try again.
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div 
        className="bg-dark-950 border border-neon-blue/30 rounded-2xl p-8 w-full max-w-4xl max-h-[90vh] overflow-y-auto glass-effect"
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        transition={{ duration: 0.3 }}
      >
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-3xl font-gaming font-bold text-gradient mb-2">
              Register for {tournament.name}
            </h2>
            <p className="text-gray-400">Complete your tournament registration</p>
          </div>
          <motion.button 
            onClick={onClose}
            className="text-gray-400 hover:text-neon-red transition-colors p-2 rounded-xl hover:bg-neon-red/10"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </motion.button>
        </div>
        
        {/* Progress indicator */}
        <div className="flex mb-8 gap-2">
          {[1, 2, 3].map((stepNum) => (
            <div key={stepNum} className="flex-1 relative">
              <div className={`h-2 rounded-full transition-all duration-300 ${
                step >= stepNum 
                  ? 'bg-gradient-to-r from-neon-orange to-neon-pink glow-animation' 
                  : 'bg-gray-700'
              }`}></div>
              <div className={`absolute -top-6 left-1/2 transform -translate-x-1/2 text-xs font-medium ${
                step >= stepNum ? 'text-neon-orange' : 'text-gray-500'
              }`}>
                Step {stepNum}
              </div>
            </div>
          ))}
        </div>
        
        {/* Error alert */}
        <AnimatePresence>
          {error && (
            <motion.div 
              className="bg-neon-red/20 border border-neon-red/50 text-neon-red p-4 rounded-xl mb-6 glass-effect"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <div className="flex items-center">
                <svg className="w-5 h-5 mr-3" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                {error}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        
        <form onSubmit={handleSubmit}>
          <AnimatePresence mode="wait">
            {/* Step 1: Team Information */}
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <h3 className="text-2xl font-bold text-gradient mb-6">🏆 Team Information</h3>
                
                <div className="mb-6">
                  <label className="block text-gray-300 mb-3 font-medium">Team Name*</label>
                  <input
                    type="text"
                    value={teamName}
                    onChange={(e) => setTeamName(e.target.value)}
                    className="w-full bg-dark-900/50 border border-neon-blue/30 rounded-xl px-4 py-3 text-white glass-effect focus:border-neon-blue focus:ring-2 focus:ring-neon-blue/20 transition-all"
                    placeholder="Enter your team name"
                    required
                  />
                </div>
                
                <div className="border-t border-neon-blue/20 my-8 pt-8">
                  <h4 className="text-xl font-bold text-gradient mb-6">👑 Team Leader Information</h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-gray-300 mb-3 font-medium">Full Name*</label>
                      <input
                        type="text"
                        value={teamLeader.name}
                        onChange={(e) => setTeamLeader({...teamLeader, name: e.target.value})}
                        className="w-full bg-dark-900/50 border border-neon-blue/30 rounded-xl px-4 py-3 text-white glass-effect focus:border-neon-blue focus:ring-2 focus:ring-neon-blue/20 transition-all"
                        placeholder="John Doe"
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="block text-gray-300 mb-3 font-medium">Email*</label>
                      <input
                        type="email"
                        value={teamLeader.email}
                        onChange={(e) => setTeamLeader({...teamLeader, email: e.target.value})}
                        className="w-full bg-dark-900/50 border border-neon-blue/30 rounded-xl px-4 py-3 text-white glass-effect focus:border-neon-blue focus:ring-2 focus:ring-neon-blue/20 transition-all"
                        placeholder="johndoe@example.com"
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="block text-gray-300 mb-3 font-medium">Phone Number*</label>
                      <input
                        type="tel"
                        value={teamLeader.phone}
                        onChange={(e) => setTeamLeader({...teamLeader, phone: e.target.value})}
                        className="w-full bg-dark-900/50 border border-neon-blue/30 rounded-xl px-4 py-3 text-white glass-effect focus:border-neon-blue focus:ring-2 focus:ring-neon-blue/20 transition-all"
                        placeholder="+91 9876543210"
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="block text-gray-300 mb-3 font-medium">
                        🎮 {tournament.game} Game ID/Username*
                      </label>
                      <input
                        type="text"
                        value={teamLeader.gameId}
                        onChange={(e) => setTeamLeader({...teamLeader, gameId: e.target.value})}
                        className="w-full bg-dark-900/50 border border-neon-blue/30 rounded-xl px-4 py-3 text-white glass-effect focus:border-neon-blue focus:ring-2 focus:ring-neon-blue/20 transition-all"
                        placeholder="Your in-game ID"
                        required
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
            
            {/* Step 2: Team Members */}
            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <h3 className="text-2xl font-bold text-gradient mb-4">👥 Team Members</h3>
                <p className="text-gray-400 mb-8">
                  Please provide details for {tournament.teamSize - 1} team members (excluding team leader)
                </p>
                
                <div className="space-y-6">
                  {members.map((member, index) => (
                    <motion.div 
                      key={index} 
                      className="border border-neon-blue/20 rounded-xl p-6 glass-effect"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <h4 className="font-bold text-lg text-gradient mb-4">
                        Team Member {index + 1}
                      </h4>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-gray-300 mb-2 font-medium">Full Name*</label>
                          <input
                            type="text"
                            value={member.name}
                            onChange={(e) => updateMember(index, 'name', e.target.value)}
                            className="w-full bg-dark-900/50 border border-neon-blue/30 rounded-xl px-4 py-3 text-white glass-effect focus:border-neon-blue focus:ring-2 focus:ring-neon-blue/20 transition-all"
                            placeholder="John Doe"
                            required
                          />
                        </div>
                        
                        <div>
                          <label className="block text-gray-300 mb-2 font-medium">Email*</label>
                          <input
                            type="email"
                            value={member.email}
                            onChange={(e) => updateMember(index, 'email', e.target.value)}
                            className="w-full bg-dark-900/50 border border-neon-blue/30 rounded-xl px-4 py-3 text-white glass-effect focus:border-neon-blue focus:ring-2 focus:ring-neon-blue/20 transition-all"
                            placeholder="johndoe@example.com"
                            required
                          />
                        </div>
                        
                        <div className="md:col-span-2">
                          <label className="block text-gray-300 mb-2 font-medium">
                            🎮 {tournament.game} Game ID/Username*
                          </label>
                          <input
                            type="text"
                            value={member.gameId}
                            onChange={(e) => updateMember(index, 'gameId', e.target.value)}
                            className="w-full bg-dark-900/50 border border-neon-blue/30 rounded-xl px-4 py-3 text-white glass-effect focus:border-neon-blue focus:ring-2 focus:ring-neon-blue/20 transition-all"
                            placeholder="In-game ID"
                            required
                          />
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
            
            {/* Step 3: Payment and Confirmation */}
            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <h3 className="text-2xl font-bold text-gradient mb-6">💳 Payment & Confirmation</h3>
                
                {tournament.registrationFee > 0 ? (
                  <div className="space-y-6">
                    {/* Registration Fee */}
                    <div className="glass-effect p-6 rounded-xl border border-neon-orange/30">
                      <h4 className="font-bold text-lg mb-3 text-gradient">Registration Fee</h4>
                      <p className="text-4xl font-bold text-neon-orange glow-text">₹{tournament.registrationFee}</p>
                    </div>
                    
                    {/* Payment Method */}
                    <div className="glass-effect p-6 rounded-xl border border-neon-blue/30">
                      <div className="flex items-center mb-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-neon-blue to-neon-purple rounded-xl flex items-center justify-center mr-4 glow-animation">
                          <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M4 4a2 2 0 00-2 2v4a2 2 0 002 2V6h10a2 2 0 00-2-2H4zm2 6a2 2 0 012-2h8a2 2 0 012 2v4a2 2 0 01-2 2H8a2 2 0 01-2-2v-4zm6 4a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                          </svg>
                        </div>
                        <div>
                          <p className="font-bold text-xl text-neon-blue">Secure Payment with Razorpay</p>
                          <p className="text-gray-300">Pay securely using UPI, Cards, Net Banking & more</p>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-3">
                        {['UPI', 'Cards', 'Net Banking', 'Wallets'].map((method) => (
                          <span key={method} className="glass-effect px-3 py-2 rounded-lg text-sm font-medium border border-neon-blue/30 text-neon-blue">
                            {method}
                          </span>
                        ))}
                      </div>
                    </div>
                    
                    {/* Payment Process */}
                    <div className="glass-effect p-6 rounded-xl border border-neon-orange/30">
                      <p className="font-bold text-lg text-neon-orange mb-4">Payment Process:</p>
                      <ol className="space-y-2">
                        {[
                          'Complete team registration details',
                          'Click "Submit Registration" to proceed',
                          "You'll be redirected to secure Razorpay payment gateway",
                          'Complete payment using your preferred method',
                          'Registration will be confirmed automatically after successful payment'
                        ].map((step, index) => (
                          <li key={index} className="flex items-start text-gray-300">
                            <span className="flex-shrink-0 w-6 h-6 bg-gradient-to-br from-neon-orange to-neon-pink rounded-full flex items-center justify-center text-xs font-bold text-white mr-3 mt-0.5">
                              {index + 1}
                            </span>
                            {step}
                          </li>
                        ))}
                      </ol>
                    </div>
                  </div>
                ) : (
                  <div className="glass-effect p-6 rounded-xl border border-neon-green/30">
                    <div className="flex items-center">
                      <div className="w-12 h-12 bg-gradient-to-br from-neon-green to-green-400 rounded-xl flex items-center justify-center mr-4 glow-animation">
                        <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-neon-green font-bold text-xl">Free Tournament!</p>
                        <p className="text-gray-300">This tournament has no registration fee. You can register for free!</p>
                      </div>
                    </div>
                  </div>
                )}
                
                {/* Add payment status indicator - insert this before Terms and Conditions */}
                {/* Payment Status Indicator */}
                {(isSubmitting || paymentStatus) && (
                  <div className="mt-6 mb-3">
                    {isSubmitting && paymentStatus === 'pending' && (
                      <div className="glass-effect p-4 rounded-xl border border-yellow-500/30 bg-yellow-500/10">
                        <div className="flex items-center">
                          <svg className="animate-spin h-5 w-5 mr-3 text-yellow-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          <p className="text-yellow-500 font-medium">Preparing registration...</p>
                        </div>
                      </div>
                    )}

                    {paymentStatus === 'processing' && (
                      <div className="glass-effect p-4 rounded-xl border border-neon-blue/30 bg-neon-blue/10">
                        <div className="flex items-center">
                          <svg className="animate-spin h-5 w-5 mr-3 text-neon-blue" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          <p className="text-neon-blue font-medium">Processing payment. Please wait...</p>
                        </div>
                      </div>
                    )}

                    {paymentStatus === 'success' && !isSubmitting && (
                      <div className="glass-effect p-4 rounded-xl border border-neon-green/30 bg-neon-green/10">
                        <div className="flex items-center">
                          <div className="w-5 h-5 mr-3 text-neon-green flex items-center justify-center">
                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                          </div>
                          <p className="text-neon-green font-medium">Payment successful! Your registration is complete.</p>
                        </div>
                      </div>
                    )}

                    {paymentStatus === 'failed' && !isSubmitting && (
                      <div className="glass-effect p-4 rounded-xl border border-neon-red/30 bg-neon-red/10">
                        <div className="flex items-start">
                          <div className="w-5 h-5 mr-3 text-neon-red flex items-center justify-center mt-0.5">
                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                            </svg>
                          </div>
                          <div>
                            <p className="text-neon-red font-medium">Payment failed</p>
                            <p className="text-gray-300 text-sm mt-1">{paymentError || 'An error occurred during payment processing. Please try again.'}</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Error display */}
                {error && (
                  <div className="mt-6 mb-3 glass-effect p-4 rounded-xl border border-neon-red/30 bg-neon-red/10">
                    <div className="flex items-start">
                      <div className="w-5 h-5 mr-3 text-neon-red flex items-center justify-center mt-0.5">
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <p className="text-neon-red">{error}</p>
                    </div>
                  </div>
                )}

                {/* Terms and Conditions */}
                <div className="mt-8">
                  <label className="flex items-start cursor-pointer group">
                    <div className="relative">
                      <input
                        type="checkbox"
                        checked={agreedToTerms}
                        onChange={(e) => setAgreedToTerms(e.target.checked)}
                        className="sr-only"
                        required
                      />
                      <div className={`w-6 h-6 rounded-lg border-2 transition-all ${
                        agreedToTerms 
                          ? 'bg-gradient-to-br from-neon-blue to-neon-purple border-neon-blue' 
                          : 'border-gray-500 group-hover:border-neon-blue'
                      }`}>
                        {agreedToTerms && (
                          <svg className="w-4 h-4 text-white absolute top-0.5 left-0.5" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        )}
                      </div>
                    </div>
                    <span className="ml-3 text-gray-300 leading-relaxed">
                      I agree to the tournament rules and terms & conditions. I confirm that all the information provided is accurate.
                    </span>
                  </label>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          
          {/* Navigation buttons */}
          <div className="flex justify-between mt-10 pt-6 border-t border-neon-blue/20">
            {step > 1 ? (
              <motion.button
                type="button"
                onClick={handlePrevStep}
                className="px-8 py-3 glass-effect border border-neon-blue/30 hover:border-neon-blue text-white font-medium rounded-xl transition-all hover:bg-neon-blue/10"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                ← Back
              </motion.button>
            ) : (
              <motion.button
                type="button"
                onClick={onClose}
                className="px-8 py-3 glass-effect border border-gray-600 hover:border-neon-red text-gray-300 hover:text-neon-red font-medium rounded-xl transition-all"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Cancel
              </motion.button>
            )}
            
            {step < 3 ? (
              <motion.button
                type="button"
                onClick={handleNextStep}
                className="px-8 py-3 bg-gradient-to-r from-neon-orange to-neon-pink text-white font-bold rounded-xl transition-all hover:shadow-neon glow-animation"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Next →
              </motion.button>
            ) : (
              <motion.button
                type="submit"
                disabled={isSubmitting || isPaymentLoading}
                className={`px-8 py-3 font-bold rounded-xl transition-all flex items-center ${
                  isSubmitting || isPaymentLoading 
                    ? 'bg-gray-600 text-gray-300 cursor-not-allowed' 
                    : 'bg-gradient-to-r from-neon-orange to-neon-pink text-white hover:shadow-neon glow-animation'
                }`}
                whileHover={!isSubmitting && !isPaymentLoading ? { scale: 1.05 } : {}}
                whileTap={!isSubmitting && !isPaymentLoading ? { scale: 0.95 } : {}}
              >
                {isSubmitting || isPaymentLoading ? (
                  <>
                    <svg className="animate-spin h-5 w-5 mr-3" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    {isPaymentLoading ? 'Processing Payment...' : 'Creating Registration...'}
                  </>
                ) : (
                  tournament.registrationFee > 0 ? 'Proceed to Payment' : 'Submit Registration'
                )}
              </motion.button>
            )}
          </div>
        </form>
      </motion.div>
    </div>
  );
}