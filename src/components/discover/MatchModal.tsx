"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Heart, ArrowRight, Compass } from "lucide-react";
import { Profile } from "@/types/profile";

interface MatchModalProps {
  isOpen: boolean;
  matchedProfile: Profile | null;
  onKeepSwiping: () => void;
  onViewMatches: () => void;
}

// Confetti particle configuration for celebration animation
const CONFETTI_PARTICLES = Array.from({ length: 24 }).map((_, i) => ({
  id: i,
  x: (i % 6 - 2.5) * 60 + (Math.random() * 20 - 10),
  y: -120 - Math.random() * 160,
  scale: Math.random() * 0.6 + 0.6,
  rotation: Math.random() * 360,
  color:
    i % 3 === 0
      ? "#FF3980" // Coy Pink
      : i % 3 === 1
      ? "#9333EA" // Purple
      : "#F59E0B", // Amber Gold
}));

export function MatchModal({
  isOpen,
  matchedProfile,
  onKeepSwiping,
  onViewMatches,
}: MatchModalProps) {
  if (!isOpen || !matchedProfile) return null;

  const demoUserPhoto =
    "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=400&q=80";

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
        {/* Floating Celebration Particles */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {CONFETTI_PARTICLES.map((particle) => (
            <motion.div
              key={particle.id}
              initial={{
                x: 0,
                y: 0,
                scale: 0,
                rotate: 0,
                opacity: 1,
              }}
              animate={{
                x: particle.x,
                y: particle.y,
                scale: particle.scale,
                rotate: particle.rotation + 360,
                opacity: [1, 1, 0],
              }}
              transition={{
                duration: 1.4,
                ease: "easeOut",
                repeat: Infinity,
                repeatDelay: 1.5,
                delay: (particle.id % 5) * 0.1,
              }}
              style={{
                position: "absolute",
                top: "45%",
                left: "50%",
                width: 10,
                height: 10,
                borderRadius: particle.id % 2 === 0 ? "50%" : "2px",
                backgroundColor: particle.color,
              }}
            />
          ))}
        </div>

        {/* Modal Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.8, y: 30 }}
          transition={{ type: "spring", stiffness: 350, damping: 25 }}
          className="relative w-full max-w-sm rounded-[36px] border-2 border-coy-black bg-white p-7 text-center coy-shadow-md overflow-hidden z-10"
        >
          {/* Top Badge */}
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-coy-black bg-coy-pink-light text-coy-pink coy-shadow-sm mb-4">
            <Sparkles className="h-7 w-7 stroke-[2.5] animate-pulse" />
          </div>

          <motion.h2
            initial={{ scale: 0.9 }}
            animate={{ scale: [0.9, 1.05, 1] }}
            transition={{ duration: 0.4 }}
            className="text-3xl font-black tracking-tight text-coy-black"
          >
            It&apos;s a Match!
          </motion.h2>

          <p className="mt-2 text-xs text-coy-muted font-medium leading-relaxed">
            You and <span className="text-coy-black font-bold">{matchedProfile.name}</span> both liked each other!
          </p>

          {/* Both Profile Images with Overlapping Heart */}
          <div className="my-6 flex items-center justify-center -space-x-5 relative">
            {/* Demo User Image */}
            <motion.div
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="relative h-24 w-24 overflow-hidden rounded-full border-3 border-coy-black bg-lavender shadow-lg ring-4 ring-lavender"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={demoUserPhoto}
                alt="Your Profile"
                className="h-full w-full object-cover"
              />
            </motion.div>

            {/* Central Heart Badge */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: [0, 1.25, 1] }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="relative z-20 flex h-11 w-11 items-center justify-center rounded-full border-2 border-coy-black bg-coy-pink text-white shadow-md"
            >
              <Heart className="h-5 w-5 fill-white stroke-[2.5] animate-pulse" />
            </motion.div>

            {/* Matched Profile Image */}
            <motion.div
              initial={{ x: 20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="relative h-24 w-24 overflow-hidden rounded-full border-3 border-coy-black bg-lavender shadow-lg ring-4 ring-coy-pink/30"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={matchedProfile.photo}
                alt={matchedProfile.name}
                className="h-full w-full object-cover"
              />
            </motion.div>
          </div>

          {/* Matched Profile Summary Box */}
          <div className="rounded-2xl border border-coy-black bg-lavender p-3 mb-6">
            <p className="text-sm font-extrabold text-coy-black">
              {matchedProfile.name}, {matchedProfile.age}
            </p>
            <p className="text-xs text-coy-muted mt-0.5">
              {matchedProfile.location}
            </p>
          </div>

          {/* Action CTAs */}
          <div className="space-y-2.5">
            <button
              onClick={onViewMatches}
              className="w-full flex items-center justify-center gap-2 rounded-full border-2 border-coy-black bg-coy-pink py-3 px-5 text-xs font-black text-white coy-shadow-sm coy-shadow-hover transition-all focus:outline-none"
            >
              <span>View Matches</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              onClick={onKeepSwiping}
              className="w-full flex items-center justify-center gap-2 rounded-full border-2 border-coy-black bg-white py-2.5 px-5 text-xs font-bold text-coy-black coy-shadow-sm coy-shadow-hover transition-all focus:outline-none hover:bg-lavender"
            >
              <Compass className="h-4 w-4 text-coy-black" />
              <span>Continue Discovering</span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
