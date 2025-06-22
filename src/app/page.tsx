"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import ClientOnly from "@/components/ClientOnly";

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
        
        {/* Client-only dynamic background effects */}
        <ClientOnly>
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
          
          <motion.div
            className="absolute w-96 h-96 bg-neon-blue/10 rounded-full blur-3xl"
            style={{
              left: mousePosition.x - 192,
              top: mousePosition.y - 192,
            }}
            transition={{ type: "spring", stiffness: 50, damping: 30 }}
          />
        </ClientOnly>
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
            sizes="100vw"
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
              <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold font-gaming text-gradient leading-tight mb-6">
                <span className="block">Welcome to the</span>
                <span className="block text-gradient">Future of Gaming</span>
              </h1>
              <p className="text-lg md:text-xl lg:text-2xl text-gray-300 mb-8 max-w-3xl mx-auto leading-relaxed">
                Join India&apos;s premier esports platform where champions are born, 
                communities thrive, and gaming dreams become reality.
              </p>
            </motion.div>

            <motion.div 
              variants={itemVariants}
              className="flex flex-col sm:flex-row gap-4 sm:gap-6 justify-center items-center mb-12"
            >
              <Link href="/tournaments" className="btn-gaming text-base sm:text-lg px-6 sm:px-8 py-3 sm:py-4 w-full sm:w-auto">
                <span className="mr-2">🏆</span>
                Join Tournaments
              </Link>
              <Link href="/register" className="btn-gaming-outline text-base sm:text-lg px-6 sm:px-8 py-3 sm:py-4 w-full sm:w-auto">
                <span className="mr-2">🚀</span>
                Start Your Journey
              </Link>
            </motion.div>

            <motion.div 
              variants={itemVariants}
              className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 max-w-4xl mx-auto"
            >
              {[
                { number: "10K+", label: "Active Players" },
                { number: "500+", label: "Tournaments" },
                { number: "₹50L+", label: "Prize Pool" },
                { number: "100+", label: "Communities" },
              ].map((stat, index) => (
                <motion.div
                  key={index}
                  className="glass-effect rounded-xl p-4 sm:p-6 text-center border border-neon-blue/20"
                  whileHover={{ scale: 1.05, borderColor: "rgba(0, 245, 255, 0.5)" }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <div className="text-xl sm:text-2xl md:text-3xl font-bold text-gradient mb-2">
                    {stat.number}
                  </div>
                  <div className="text-gray-400 text-xs sm:text-sm">{stat.label}</div>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <ClientOnly>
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
        </ClientOnly>
      </section>

      {/* Featured Games Section */}
      <section className="py-16 sm:py-20 relative z-10">
        <div className="container mx-auto px-4">
          <motion.div 
            className="text-center mb-12 sm:mb-16"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold font-gaming text-white mb-6">Featured Games</h2>
            <p className="text-gray-400 max-w-2xl mx-auto text-base sm:text-lg">
              Compete in the most popular esports titles and climb the ranks
            </p>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[
              {
                name: "Valorant",
                image: "/images/valorant.jpg",
                players: "2.5M+",
                tournaments: "150+",
                href: "/games?filter=valorant"
              },
              {
                name: "BGMI",
                image: "/images/bgmi.jpg",
                players: "5M+",
                tournaments: "200+",
                href: "/games?filter=bgmi"
              },
              {
                name: "CS:GO",
                image: "/images/csgo.jpg",
                players: "1.8M+",
                tournaments: "120+",
                href: "/games?filter=csgo"
              },
              {
                name: "Free Fire",
                image: "/images/free-fire.jpg",
                players: "8M+",
                tournaments: "300+",
                href: "/games?filter=freefire"
              },
              {
                name: "FIFA",
                image: "/images/fifa.jpg",
                players: "900K+",
                tournaments: "80+",
                href: "/games?filter=fifa"
              },
              {
                name: "COD Mobile",
                image: "/images/cod-mobile.jpg",
                players: "3M+",
                tournaments: "180+",
                href: "/games?filter=codmobile"
              }
            ].map((game, index) => (
              <motion.div
                key={game.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1, duration: 0.6 }}
                whileHover={{ scale: 1.05 }}
                className="group"
              >
                <Link href={game.href} className="block">
                  <div className="relative overflow-hidden rounded-xl bg-gaming-card transition-all duration-300 group-hover:shadow-gaming">
                    <div className="relative h-40 w-full">
                      <Image
                        src={game.image}
                        alt={game.name}
                        fill
                        style={{ objectFit: "cover" }}
                        className="transition-transform duration-300 group-hover:scale-110"
                        sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>
                    </div>
                    
                    <div className="p-4">
                      <h3 className="font-bold text-lg text-white mb-2 group-hover:text-neon-blue transition-colors">
                        {game.name}
                      </h3>
                      <div className="flex justify-between text-sm text-gray-400">
                        <span>{game.players} Players</span>
                        <span>{game.tournaments} Tournaments</span>
                      </div>
                    </div>
                  </div>
                </Link>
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
            <h2 className="text-3xl md:text-4xl font-bold font-gaming text-white mb-6">Why Choose EpicEsports?</h2>
            <p className="text-gray-400 max-w-2xl mx-auto text-lg">
              Experience the ultimate gaming platform with cutting-edge features
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: "🏆",
                title: "Professional Tournaments",
                description: "Compete in officially sanctioned tournaments with substantial prize pools and recognition."
              },
              {
                icon: "💰",
                title: "Secure Payments",
                description: "Safe and instant prize distribution with multiple payment options and transparent transactions."
              },
              {
                icon: "📊",
                title: "Performance Analytics",
                description: "Track your progress with detailed statistics and performance insights to improve your gameplay."
              },
              {
                icon: "👥",
                title: "Community Building",
                description: "Connect with fellow gamers, form teams, and build lasting relationships in the gaming community."
              },
              {
                icon: "🎯",
                title: "Skill Development",
                description: "Access coaching resources, tutorials, and practice sessions to enhance your gaming skills."
              },
              {
                icon: "🌟",
                title: "Recognition System",
                description: "Earn badges, rankings, and achievements that showcase your gaming accomplishments."
              }
            ].map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1, duration: 0.6 }}
                className="glass-effect rounded-xl p-8 text-center border border-neon-blue/20 hover:border-neon-blue/40 transition-all duration-300"
              >
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h3 className="text-xl font-bold text-white mb-4">{feature.title}</h3>
                <p className="text-gray-400 leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 relative z-10">
        <div className="container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="max-w-4xl mx-auto"
          >
            <h2 className="text-4xl md:text-5xl font-bold font-gaming text-gradient mb-6">
              Ready to Dominate?
            </h2>
            <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
              Join thousands of gamers who have already started their journey to esports glory.
            </p>
            <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
              <Link href="/register" className="btn-gaming text-lg px-8 py-4">
                <span className="mr-2">🚀</span>
                Start Your Journey
              </Link>
              <Link href="/tournaments" className="btn-gaming-outline text-lg px-8 py-4">
                <span className="mr-2">👀</span>
                Browse Tournaments
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
