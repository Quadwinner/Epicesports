'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';

export default function HostTournament() {
  const [formData, setFormData] = useState({
    tournamentName: '',
    game: '',
    prize: '',
    entryFee: '',
    maxTeams: '',
    startDate: '',
    description: '',
    rules: '',
    contactEmail: '',
    organizerName: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  const games = [
    'BGMI/PUBG Mobile',
    'Free Fire',
    'Call of Duty Mobile',
    'Valorant',
    'CS:GO',
    'FIFA',
    'Other',
  ];

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage('');

    try {
      const res = await fetch('/api/host-tournament', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (res.ok) {
        setMessage(data.message);
        setFormData({
          tournamentName: '',
          game: '',
          prize: '',
          entryFee: '',
          maxTeams: '',
          startDate: '',
          description: '',
          rules: '',
          contactEmail: '',
          organizerName: '',
        });
      } else {
        setMessage(data.error || 'Error submitting proposal. Please try again.');
      }
    } catch (error) {
      setMessage('Network error. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-dark-900 via-dark-800 to-purple-900">
      <div className="container mx-auto px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-4xl mx-auto"
        >
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
              Host a <span className="text-gradient bg-gradient-to-r from-neon-blue to-neon-purple bg-clip-text text-transparent">Tournament</span>
            </h1>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">
              Want to organize an esports tournament? Submit your proposal and we'll help bring your vision to life!
            </p>
          </div>

          {/* Form */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="bg-dark-800/50 backdrop-blur-xl rounded-2xl p-8 border border-dark-700"
          >
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                {/* Tournament Name */}
                <div>
                  <label htmlFor="tournamentName" className="block text-sm font-medium text-gray-300 mb-2">
                    Tournament Name *
                  </label>
                  <input
                    type="text"
                    id="tournamentName"
                    name="tournamentName"
                    value={formData.tournamentName}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 bg-dark-700 border border-dark-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-neon-blue focus:border-transparent"
                    placeholder="Epic Championship 2025"
                  />
                </div>

                {/* Game */}
                <div>
                  <label htmlFor="game" className="block text-sm font-medium text-gray-300 mb-2">
                    Game *
                  </label>
                  <select
                    id="game"
                    name="game"
                    value={formData.game}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 bg-dark-700 border border-dark-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-neon-blue focus:border-transparent"
                  >
                    <option value="">Select a game</option>
                    {games.map((game) => (
                      <option key={game} value={game}>
                        {game}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Prize Pool */}
                <div>
                  <label htmlFor="prize" className="block text-sm font-medium text-gray-300 mb-2">
                    Prize Pool (₹) *
                  </label>
                  <input
                    type="number"
                    id="prize"
                    name="prize"
                    value={formData.prize}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 bg-dark-700 border border-dark-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-neon-blue focus:border-transparent"
                    placeholder="50000"
                  />
                </div>

                {/* Entry Fee */}
                <div>
                  <label htmlFor="entryFee" className="block text-sm font-medium text-gray-300 mb-2">
                    Entry Fee (₹) *
                  </label>
                  <input
                    type="number"
                    id="entryFee"
                    name="entryFee"
                    value={formData.entryFee}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 bg-dark-700 border border-dark-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-neon-blue focus:border-transparent"
                    placeholder="100"
                  />
                </div>

                {/* Max Teams */}
                <div>
                  <label htmlFor="maxTeams" className="block text-sm font-medium text-gray-300 mb-2">
                    Maximum Teams *
                  </label>
                  <input
                    type="number"
                    id="maxTeams"
                    name="maxTeams"
                    value={formData.maxTeams}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 bg-dark-700 border border-dark-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-neon-blue focus:border-transparent"
                    placeholder="100"
                  />
                </div>

                {/* Start Date */}
                <div>
                  <label htmlFor="startDate" className="block text-sm font-medium text-gray-300 mb-2">
                    Proposed Start Date *
                  </label>
                  <input
                    type="date"
                    id="startDate"
                    name="startDate"
                    value={formData.startDate}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 bg-dark-700 border border-dark-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-neon-blue focus:border-transparent"
                  />
                </div>

                {/* Organizer Name */}
                <div>
                  <label htmlFor="organizerName" className="block text-sm font-medium text-gray-300 mb-2">
                    Organizer Name *
                  </label>
                  <input
                    type="text"
                    id="organizerName"
                    name="organizerName"
                    value={formData.organizerName}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 bg-dark-700 border border-dark-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-neon-blue focus:border-transparent"
                    placeholder="Your name or organization"
                  />
                </div>

                {/* Contact Email */}
                <div>
                  <label htmlFor="contactEmail" className="block text-sm font-medium text-gray-300 mb-2">
                    Contact Email *
                  </label>
                  <input
                    type="email"
                    id="contactEmail"
                    name="contactEmail"
                    value={formData.contactEmail}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 bg-dark-700 border border-dark-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-neon-blue focus:border-transparent"
                    placeholder="contact@example.com"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-300 mb-2">
                  Tournament Description *
                </label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  required
                  rows={4}
                  className="w-full px-4 py-3 bg-dark-700 border border-dark-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-neon-blue focus:border-transparent"
                  placeholder="Describe your tournament, format, and any special features..."
                />
              </div>

              {/* Rules */}
              <div>
                <label htmlFor="rules" className="block text-sm font-medium text-gray-300 mb-2">
                  Tournament Rules
                </label>
                <textarea
                  id="rules"
                  name="rules"
                  value={formData.rules}
                  onChange={handleChange}
                  rows={4}
                  className="w-full px-4 py-3 bg-dark-700 border border-dark-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-neon-blue focus:border-transparent"
                  placeholder="List the main rules and regulations for your tournament..."
                />
              </div>

              {message && (
                <div className={`p-4 rounded-lg ${
                  message.includes('Error') 
                    ? 'bg-red-500/10 border border-red-500/30 text-red-400' 
                    : 'bg-green-500/10 border border-green-500/30 text-green-400'
                }`}>
                  {message}
                </div>
              )}

              {/* Submit Button */}
              <div className="flex gap-4">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 py-3 px-6 bg-gradient-to-r from-neon-blue to-neon-purple text-white font-medium rounded-lg hover:from-neon-blue/80 hover:to-neon-purple/80 focus:outline-none focus:ring-2 focus:ring-neon-blue focus:ring-offset-2 focus:ring-offset-dark-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                >
                  {isSubmitting ? 'Submitting...' : 'Submit Proposal'}
                </button>
                
                <Link
                  href="/tournaments"
                  className="px-6 py-3 bg-dark-700 text-white font-medium rounded-lg hover:bg-dark-600 focus:outline-none focus:ring-2 focus:ring-dark-500 focus:ring-offset-2 focus:ring-offset-dark-800 transition-all duration-200"
                >
                  Cancel
                </Link>
              </div>
            </form>
          </motion.div>

          {/* Info Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="mt-12 bg-dark-800/30 backdrop-blur-xl rounded-2xl p-8 border border-dark-700"
          >
            <h2 className="text-2xl font-bold text-white mb-4">Tournament Hosting Guidelines</h2>
            <div className="grid md:grid-cols-2 gap-6 text-gray-400">
              <div>
                <h3 className="text-lg font-semibold text-neon-blue mb-2">Requirements</h3>
                <ul className="space-y-2">
                  <li>• Minimum prize pool of ₹10,000</li>
                  <li>• Clear tournament format and rules</li>
                  <li>• Reliable tournament management</li>
                  <li>• Professional communication</li>
                </ul>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-neon-purple mb-2">What We Provide</h3>
                <ul className="space-y-2">
                  <li>• Platform integration and hosting</li>
                  <li>• Registration management</li>
                  <li>• Payment processing</li>
                  <li>• Marketing and promotion</li>
                </ul>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
