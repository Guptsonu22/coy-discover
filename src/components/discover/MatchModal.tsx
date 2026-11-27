"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, MessageCircleHeart, ArrowRight } from "lucide-react";
import { Profile } from "@/types/profile";

interface MatchModalProps {
  isOpen: boolean;
  matchedProfile: Profile | null;
  onKeepSwiping: () => void;
  onViewMatches: () => void;
}

export function MatchModal({
  isOpen,
  matchedProfile,
  onKeepSwiping,
  onViewMatches,
}: MatchModalProps) {
  if (!isOpen || !matchedProfile) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.85, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.85, y: 20 }}
          transition={{ type: "spring", stiffness: 350, damping: 25 }}
          className="relative w-full max-w-sm rounded-[36px] border-2 border-coy-black bg-white p-7 text-center coy-shadow-md overflow-hidden"
        >
          {/* Top celebratory accent */}
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-coy-black bg-coy-pink-light text-coy-pink coy-shadow-sm mb-4">
            <Sparkles className="h-7 w-7 stroke-[2.5] animate-pulse" />
          </div>

          <h2 className="text-3xl font-black tracking-tight text-coy-black">
            It&apos;s a Match!
          </h2>

          <p className="mt-2 text-xs text-coy-muted font-medium leading-relaxed">
            You and <span className="text-coy-black font-bold">{matchedProfile.name}</span> both liked each other. The secret is out!
          </p>

          {/* Overlapping profile avatars */}
          <div className="my-6 flex items-center justify-center -space-x-4">
            <div className="relative h-20 w-20 overflow-hidden rounded-full border-2 border-coy-black bg-lavender coy-shadow-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=400&q=80"
                alt="You"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="relative z-10 flex h-10 w-10 items-center justify-center rounded-full border-2 border-coy-black bg-coy-pink text-white coy-shadow-sm">
              <MessageCircleHeart className="h-5 w-5 fill-white" />
            </div>
            <div className="relative h-20 w-20 overflow-hidden rounded-full border-2 border-coy-black bg-lavender coy-shadow-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={matchedProfile.photo}
                alt={matchedProfile.name}
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          {/* Location & Tags Preview */}
          <div className="rounded-2xl border border-coy-black bg-lavender p-3 mb-6">
            <p className="text-xs font-bold text-coy-black">
              {matchedProfile.name}, {matchedProfile.age}
            </p>
            <p className="text-[11px] text-coy-muted mt-0.5">
              {matchedProfile.location}
            </p>
          </div>

          {/* Action CTAs */}
          <div className="space-y-2.5">
            <button
              onClick={onViewMatches}
              className="w-full flex items-center justify-center gap-2 rounded-full border-2 border-coy-black bg-coy-pink py-3 px-5 text-xs font-black text-white coy-shadow-sm coy-shadow-hover transition-all focus:outline-none"
            >
              <span>View in Matches</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              onClick={onKeepSwiping}
              className="w-full rounded-full border-2 border-coy-black bg-white py-2.5 px-5 text-xs font-bold text-coy-black coy-shadow-sm coy-shadow-hover transition-all focus:outline-none hover:bg-lavender"
            >
              Keep Swiping
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
