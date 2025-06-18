"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";

// Force dynamic rendering
export const dynamic = 'force-dynamic';

export default function Home() {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.3,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring" as const,
        stiffness: 100,
      },
    },
  };

  // Generate deterministic particle positions
  const particles = Array.from({ length: 50 }, (_, i) => ({
    id: i,
    left: (i * 7.3) % 100, // Deterministic positioning
    top: (i * 11.7) % 100,
    delay: (i * 0.1) % 2,
    duration: 3 + (i % 3),
  }));

  return (
    <div className="bg-dark-950 text-white overflow-hidden">
      {/* Animated Background */}
      <div className="fixed inset-0 z-0">
        <div className="absolute inset-0 bg-gradient-to-br from-dark-900 via-dark-950 to-black"></div>
        
        {/* Only render particles after mounting to avoid hydration issues */}
        {mounted && (
          <div className="absolute inset-0 opacity-30">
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
                  opacity: [0, 1, 0],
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
        
        {/* Mouse follower effect - only after mounting */}
        {mounted && (
          <motion.div
            className="absolute w-96 h-96 bg-neon-blue/10 rounded-full blur-3xl"
            style={{
              left: mousePosition.x - 192,
              top: mousePosition.y - 192,
            }}
            transition={{ type: "spring", stiffness: 50, damping: 30 }}
          />
        )}
      </div>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center pt-20 z-10">
        <div className="absolute inset-0 z-0">
          <Image
            src="/images/hero-bg.jpg"
            alt="Gaming background"
            fill
            style={{ objectFit: "cover", objectPosition: "center" }}
            priority
            className="opacity-20"
          />
          <div className="absolute inset-0 bg-hero-gradient"></div>
        </div>
        
        <div className="container mx-auto px-4 z-10 text-center">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="max-w-5xl mx-auto"
          >
            <motion.div variants={itemVariants} className="mb-8">
              <h1 className="hero-title mb-6">
                <span className="block">Welcome to the</span>
                <span className="block text-gradient">Future of Gaming</span>
              </h1>
              <p className="text-xl md:text-2xl text-gray-300 mb-8 max-w-3xl mx-auto leading-relaxed">
                Join India's premier esports platform where champions are born, 
                communities thrive, and gaming dreams become reality.
              </p>
            </motion.div>

            <motion.div 
              variants={itemVariants}
              className="flex flex-col sm:flex-row gap-6 justify-center items-center mb-12"
            >
              <Link href="/tournaments" className="btn-gaming text-lg px-8 py-4">
                <span className="mr-2">🏆</span>
                Join Tournaments
              </Link>
              <Link href="/register" className="btn-gaming-outline text-lg px-8 py-4">
                <span className="mr-2">🚀</span>
                Start Your Journey
              </Link>
            </motion.div>

            <motion.div 
              variants={itemVariants}
              className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto"
            >
              {[
                { number: "10K+", label: "Active Players" },
                { number: "500+", label: "Tournaments" },
                { number: "₹50L+", label: "Prize Pool" },
                { number: "100+", label: "Communities" },
              ].map((stat, index) => (
                <motion.div
                  key={index}
                  className="glass-effect rounded-xl p-6 text-center border border-neon-blue/20"
                  whileHover={{ scale: 1.05, borderColor: "rgba(0, 245, 255, 0.5)" }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <div className="text-2xl md:text-3xl font-bold text-gradient mb-2">
                    {stat.number}
                  </div>
                  <div className="text-gray-400 text-sm">{stat.label}</div>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-8 left-1/2 transform -translate-x-1/2"
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <div className="w-6 h-10 border-2 border-neon-blue rounded-full flex justify-center">
            <motion.div
              className="w-1 h-3 bg-neon-blue rounded-full mt-2"
              animate={{ y: [0, 12, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
          </div>
        </motion.div>
      </section>

      {/* Featured Games Section */}
      <section className="py-20 relative z-10">
        <div className="container mx-auto px-4">
          <motion.div 
            className="text-center mb-16"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="section-title">Featured Games</h2>
            <p className="text-gray-400 max-w-2xl mx-auto text-lg">
              Compete in the most popular esports titles and climb the ranks
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                name: "Valorant",
                image: "/images/valorant.jpg",
                players: "2.5K+",
                tournaments: "50+",
                prize: "₹5L+",
                gradient: "from-red-500 to-orange-500",
              },
              {
                name: "BGMI",
                image: "/images/bgmi.jpg",
                players: "3.2K+",
                tournaments: "75+",
                prize: "₹8L+",
                gradient: "from-blue-500 to-purple-500",
              },
              {
                name: "Free Fire",
                image: "/images/other-games.jpg",
                players: "4.1K+",
                tournaments: "60+",
                prize: "₹6L+",
                gradient: "from-green-500 to-teal-500",
              },
            ].map((game, index) => (
              <motion.div
                key={index}
                className="group relative overflow-hidden rounded-2xl"
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: index * 0.2 }}
                whileHover={{ y: -10 }}
              >
                <div className="relative h-80">
                  <Image
                    src={game.image}
                    alt={game.name}
                    fill
                    style={{ objectFit: "cover" }}
                    className="transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent"></div>
                  <div className={`absolute inset-0 bg-gradient-to-t ${game.gradient} opacity-20 group-hover:opacity-30 transition-opacity`}></div>
                </div>
                
                <div className="absolute bottom-0 left-0 right-0 p-6">
                  <h3 className="text-2xl font-bold mb-3 text-white">{game.name}</h3>
                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div className="text-center">
                      <div className="text-lg font-bold text-neon-blue">{game.players}</div>
                      <div className="text-xs text-gray-400">Players</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-bold text-neon-purple">{game.tournaments}</div>
                      <div className="text-xs text-gray-400">Tournaments</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-bold text-neon-green">{game.prize}</div>
                      <div className="text-xs text-gray-400">Prize Pool</div>
                    </div>
                  </div>
                  <Link 
                    href={`/tournaments?game=${game.name.toLowerCase()}`}
                    className="btn-gaming w-full text-center"
                  >
                    View Tournaments
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 relative z-10">
        <div className="container mx-auto px-4">
          <motion.div 
            className="text-center mb-16"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="section-title">Why Choose EpicEsports?</h2>
            <p className="text-gray-400 max-w-2xl mx-auto text-lg">
              Experience the ultimate gaming platform designed for champions
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: "🏆",
                title: "Competitive Tournaments",
                description: "Join daily, weekly, and monthly tournaments with exciting prize pools and recognition.",
                color: "from-yellow-400 to-orange-500",
              },
              {
                icon: "👥",
                title: "Thriving Community",
                description: "Connect with like-minded gamers, form teams, and build lasting friendships.",
                color: "from-blue-400 to-purple-500",
              },
              {
                icon: "📊",
                title: "Performance Analytics",
                description: "Track your progress, analyze your gameplay, and improve your skills with detailed stats.",
                color: "from-green-400 to-teal-500",
              },
              {
                icon: "🎮",
                title: "Multi-Game Support",
                description: "Compete across multiple popular games and discover new challenges.",
                color: "from-pink-400 to-red-500",
              },
              {
                icon: "💰",
                title: "Rewarding Experience",
                description: "Earn prizes, achievements, and recognition for your gaming excellence.",
                color: "from-indigo-400 to-blue-500",
              },
              {
                icon: "🚀",
                title: "Career Opportunities",
                description: "Discover esports career paths and connect with industry professionals.",
                color: "from-purple-400 to-pink-500",
              },
            ].map((feature, index) => (
              <motion.div
                key={index}
                className="card-gaming group"
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: index * 0.1 }}
                whileHover={{ y: -5 }}
              >
                <div className={`feature-icon bg-gradient-to-br ${feature.color} mb-4 group-hover:scale-110 transition-transform`}>
                  <span className="text-2xl">{feature.icon}</span>
                </div>
                <h3 className="text-xl font-bold mb-3 text-white">{feature.title}</h3>
                <p className="text-gray-400 leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Community Section */}
      <section className="py-20 relative z-10">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <h2 className="section-title">Join Our Gaming Revolution</h2>
              <p className="text-gray-400 text-lg mb-8 leading-relaxed">
                Be part of India's fastest-growing esports community. Whether you're a casual gamer 
                or aspiring professional, we have something for everyone.
              </p>
              
              <div className="space-y-6 mb-8">
                {[
                  {
                    icon: "🎯",
                    title: "Skill Development",
                    description: "Improve your gameplay with coaching and training resources",
                  },
                  {
                    icon: "🤝",
                    title: "Team Formation",
                    description: "Find teammates and build competitive teams",
                  },
                  {
                    icon: "📈",
                    title: "Career Growth",
                    description: "Explore opportunities in the esports industry",
                  },
                ].map((item, index) => (
                  <motion.div
                    key={index}
                    className="flex items-start space-x-4"
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: index * 0.2 }}
                  >
                    <div className="feature-icon bg-gradient-to-br from-neon-blue to-neon-purple">
                      <span className="text-xl">{item.icon}</span>
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold mb-2 text-white">{item.title}</h3>
                      <p className="text-gray-400">{item.description}</p>
                    </div>
                  </motion.div>
                ))}
              </div>

              <Link href="/community" className="btn-gaming">
                <span className="mr-2">🚀</span>
                Join Community
              </Link>
            </motion.div>

            <motion.div
              className="relative"
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <div className="relative h-96 rounded-2xl overflow-hidden">
                <Image
                  src="/images/esports-team.jpg"
                  alt="EpicEsports Community"
                  fill
                  style={{ objectFit: "cover" }}
                  className="rounded-2xl"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-neon-blue/20 to-transparent rounded-2xl"></div>
              </div>
              <div className="absolute -bottom-6 -right-6 glass-effect rounded-xl p-6 border border-neon-blue/30">
                <div className="text-2xl font-bold text-gradient mb-1">15K+</div>
                <div className="text-gray-400 text-sm">Active Members</div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 relative z-10">
        <div className="container mx-auto px-4">
          <motion.div
            className="glass-effect rounded-3xl p-12 text-center border border-neon-blue/30 relative overflow-hidden"
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-neon-blue/10 via-neon-purple/10 to-neon-pink/10"></div>
            <div className="relative z-10">
              <h2 className="text-4xl md:text-5xl font-bold mb-6 text-gradient">
                Ready to Dominate?
              </h2>
              <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
                Join thousands of gamers who have already started their journey to esports glory. 
                Your next victory is just one click away.
              </p>
              <div className="flex flex-col sm:flex-row gap-6 justify-center">
                <Link href="/register" className="btn-gaming text-lg px-8 py-4">
                  <span className="mr-2">⚡</span>
                  Create Account
                </Link>
                <Link href="/tournaments" className="btn-gaming-outline text-lg px-8 py-4">
                  <span className="mr-2">🏆</span>
                  Browse Tournaments
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
