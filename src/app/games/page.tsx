"use client";

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';

export default function GamesPage() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Generate deterministic particles for background
  const particles = Array.from({ length: 35 }, (_, i) => ({
    id: i,
    left: (i * 10.3) % 100,
    top: (i * 12.7) % 100,
    delay: (i * 0.14) % 2,
    duration: 3.5 + (i % 3),
  }));

  const games = [
    {
      id: 'valorant',
      name: 'Valorant',
      description: 'Compete in high-stakes tactical shooter tournaments featuring Valorant, Riot Games\' popular 5v5 character-based tactical FPS.',
      image: '/images/valorant.jpg',
      tournamentCount: 8,
      gradient: 'from-red-500 to-orange-500',
      icon: '🎯'
    },
    {
      id: 'bgmi',
      name: 'BGMI',
      description: 'Join Battlegrounds Mobile India competitions and showcase your battle royale skills in solo, duo, or squad formats.',
      image: '/images/bgmi.jpg',
      tournamentCount: 5,
      gradient: 'from-blue-500 to-purple-500',
      icon: '🏝️'
    },
    {
      id: 'cod-mobile',
      name: 'COD Mobile',
      description: 'Participate in Call of Duty Mobile tournaments featuring both multiplayer and battle royale formats.',
      image: '/images/cod-mobile.jpg',
      tournamentCount: 3,
      gradient: 'from-green-500 to-teal-500',
      icon: '💥'
    },
    {
      id: 'free-fire',
      name: 'Free Fire',
      description: 'Compete in Garena Free Fire tournaments with fast-paced battle royale action on mobile devices.',
      image: '/images/free-fire.jpg',
      tournamentCount: 4,
      gradient: 'from-pink-500 to-red-500',
      icon: '🔥'
    },
    {
      id: 'fifa',
      name: 'FIFA',
      description: 'Test your football gaming skills in competitive FIFA tournaments for both casual and professional players.',
      image: '/images/fifa.jpg',
      tournamentCount: 2,
      gradient: 'from-yellow-500 to-orange-500',
      icon: '⚽'
    },
    {
      id: 'other',
      name: 'Other Games',
      description: 'Explore additional tournaments featuring various competitive games across different platforms.',
      image: '/images/other-games.jpg',
      tournamentCount: 6,
      gradient: 'from-purple-500 to-pink-500',
      icon: '🎮'
    }
  ];
  
  return (
    <div className="bg-dark-950 text-white min-h-screen relative overflow-hidden">
      {/* Animated Background */}
      <div className="fixed inset-0 z-0">
        <div className="absolute inset-0 bg-gradient-to-br from-dark-900 via-dark-950 to-black"></div>
        {mounted && (
          <div className="absolute inset-0 opacity-20">
            {particles.map((particle) => (
              <motion.div
                key={particle.id}
                className="absolute w-1 h-1 bg-neon-blue rounded-full"
                style={{
                  left: `${particle.left}%`,
                  top: `${particle.top}%`,
                }}
                animate={{
                  scale: [0, 1, 0],
                  opacity: [0, 0.8, 0],
                }}
                transition={{
                  duration: particle.duration,
                  repeat: Infinity,
                  delay: particle.delay,
                }}
              />
            ))}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="relative z-10 pt-20">
        {/* Hero Section */}
        <section className="relative py-20 bg-hero-gradient border-b border-neon-blue/20">
          <div className="container mx-auto px-4">
            <motion.div 
              className="text-center max-w-4xl mx-auto"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <h1 className="hero-title mb-6">
                <span className="block">Game</span>
                <span className="block text-gradient">Categories</span>
              </h1>
              <p className="text-xl md:text-2xl text-gray-300 mb-8 leading-relaxed">
                Explore our selection of competitive game categories and join tournaments that match your skills and interests.
              </p>
              
              <motion.div 
                className="flex flex-wrap justify-center gap-4 mb-8"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: 0.3 }}
              >
                {[
                  { label: 'Mobile Games', count: '12+', icon: '📱' },
                  { label: 'PC Games', count: '8+', icon: '💻' },
                  { label: 'Console Games', count: '6+', icon: '🎮' },
                ].map((stat, index) => (
                  <div key={index} className="glass-effect px-6 py-3 rounded-xl border border-neon-blue/20">
                    <span className="text-2xl mr-2">{stat.icon}</span>
                    <span className="font-bold text-neon-blue">{stat.count}</span>
                    <span className="text-gray-300 ml-2">{stat.label}</span>
                  </div>
                ))}
              </motion.div>
            </motion.div>
          </div>
        </section>
        
        {/* Games Grid */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <motion.div 
              className="text-center mb-16"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <h2 className="section-title">Popular Games</h2>
              <p className="text-gray-400 max-w-2xl mx-auto text-lg">
                Choose your battlefield and compete with the best players across India
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {games.map((game, index) => (
                <motion.div 
                  key={game.id} 
                  className="card-gaming group relative overflow-hidden"
                  initial={{ opacity: 0, y: 50 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  whileHover={{ y: -10 }}
                >
                  {/* Game Image */}
                  <div className="relative h-56 overflow-hidden rounded-t-xl">
                    <Image
                      src={game.image}
                      alt={game.name}
                      fill
                      style={{ objectFit: "cover" }}
                      className="transition-transform duration-500 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent"></div>
                    <div className={`absolute inset-0 bg-gradient-to-t ${game.gradient} opacity-20 group-hover:opacity-30 transition-opacity`}></div>
                    
                    {/* Game Icon */}
                    <div className="absolute top-4 left-4">
                      <div className="w-12 h-12 glass-effect rounded-xl flex items-center justify-center text-2xl border border-neon-blue/30">
                        {game.icon}
                      </div>
                    </div>
                    
                    {/* Tournament Count */}
                    <div className="absolute top-4 right-4">
                      <div className="glass-effect px-3 py-1 rounded-full text-sm font-semibold border border-neon-orange/30">
                        <span className="text-neon-orange">{game.tournamentCount}</span>
                        <span className="text-gray-300 ml-1">Tournaments</span>
                      </div>
                    </div>
                  </div>
                  
                  {/* Game Details */}
                  <div className="p-6">
                    <h2 className="text-2xl font-bold mb-3 text-white group-hover:text-neon-blue transition-colors">
                      {game.name}
                    </h2>
                    <p className="text-gray-400 mb-6 leading-relaxed">{game.description}</p>
                    
                    <div className="flex flex-col sm:flex-row gap-3">
                      <Link 
                        href={`/games/${game.id}`}
                        className="btn-gaming-outline flex-1 text-center"
                      >
                        View Details
                      </Link>
                      <Link 
                        href={`/tournaments?game=${game.id}`}
                        className="btn-gaming flex-1 text-center"
                      >
                        Join Tournaments
                      </Link>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
        
        {/* Stats Section */}
        <section className="py-20 bg-hero-gradient border-y border-neon-blue/20">
          <div className="container mx-auto px-4">
            <motion.div 
              className="text-center mb-16"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <h2 className="section-title">Gaming Statistics</h2>
              <p className="text-gray-400 max-w-2xl mx-auto text-lg">
                Join thousands of players competing across multiple game categories
              </p>
            </motion.div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
              {[
                { value: '25K+', label: 'Active Players', icon: '👥', color: 'from-blue-500 to-purple-500' },
                { value: '500+', label: 'Tournaments', icon: '🏆', color: 'from-yellow-500 to-orange-500' },
                { value: '₹50L+', label: 'Prize Pool', icon: '💰', color: 'from-green-500 to-teal-500' },
                { value: '15+', label: 'Game Titles', icon: '🎮', color: 'from-pink-500 to-red-500' },
              ].map((stat, index) => (
                <motion.div 
                  key={index}
                  className="card-gaming group relative overflow-hidden text-center"
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  whileHover={{ y: -5 }}
                >
                  <div className={`absolute inset-0 bg-gradient-to-br ${stat.color} opacity-10 group-hover:opacity-20 transition-opacity`}></div>
                  <div className="relative z-10">
                    <div className="text-4xl mb-3">{stat.icon}</div>
                    <div className="text-3xl font-bold text-gradient mb-2">{stat.value}</div>
                    <div className="text-gray-400 font-medium">{stat.label}</div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
        
        {/* CTA Section */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <motion.div 
              className="glass-effect rounded-3xl p-12 border border-neon-blue/30 relative overflow-hidden"
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-neon-blue/10 via-neon-purple/10 to-neon-pink/10"></div>
              <div className="relative z-10 text-center max-w-3xl mx-auto">
                <div className="text-6xl mb-6">🎮</div>
                <h2 className="text-3xl lg:text-4xl font-bold mb-4 text-gradient">
                  Don't see your favorite game?
                </h2>
                <p className="text-xl text-gray-300 mb-8 leading-relaxed">
                  We're constantly expanding our tournament offerings. Let us know what games you'd like to see on our platform!
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Link 
                    href="/contact"
                    className="btn-gaming text-lg px-8 py-4"
                  >
                    <span className="mr-2">📝</span>
                    Request a Game
                  </Link>
                  <Link 
                    href="/tournaments"
                    className="btn-gaming-outline text-lg px-8 py-4"
                  >
                    <span className="mr-2">🏆</span>
                    Browse Tournaments
                  </Link>
                </div>
              </div>
            </motion.div>
          </div>
        </section>
      </div>
    </div>
  );
} 