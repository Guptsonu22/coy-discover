"use client";

import { useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useTransform,
  PanInfo,
  animate,
} from "framer-motion";
import { Profile } from "@/types/profile";
import { ProfileCard } from "./ProfileCard";
import { Heart, X } from "lucide-react";

interface SwipeCardProps {
  profile: Profile;
  onSwipe: (direction: "LIKE" | "PASS") => void;
  isProcessing?: boolean;
}

export function SwipeCard({
  profile,
  onSwipe,
  isProcessing = false,
}: SwipeCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [exitDirection, setExitDirection] = useState<"LIKE" | "PASS" | null>(
    null
  );

  const x = useMotionValue(0);

  // Rotation formula: maps horizontal drag displacement to subtle tilt angle
  const rotate = useTransform(x, [-260, 0, 260], [-18, 0, 18]);

  // Indicator badges opacity and scale
  const likeOpacity = useTransform(x, [20, 90], [0, 1]);
  const likeScale = useTransform(x, [20, 100], [0.8, 1.1]);

  const passOpacity = useTransform(x, [-90, -20], [1, 0]);
  const passScale = useTransform(x, [-100, -20], [1.1, 0.8]);

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (isProcessing || exitDirection) return;

    const swipeThreshold = 100;
    const velocityThreshold = 400;

    if (info.offset.x > swipeThreshold || info.velocity.x > velocityThreshold) {
      triggerSwipe("LIKE");
    } else if (
      info.offset.x < -swipeThreshold ||
      info.velocity.x < -velocityThreshold
    ) {
      triggerSwipe("PASS");
    } else {
      // Spring back to center
      animate(x, 0, { type: "spring", stiffness: 350, damping: 25 });
    }
  };

  const triggerSwipe = (direction: "LIKE" | "PASS") => {
    setExitDirection(direction);
    const targetX = direction === "LIKE" ? 550 : -550;
    const targetRotate = direction === "LIKE" ? 24 : -24;

    animate(x, targetX, {
      duration: 0.35,
      ease: [0.32, 0.72, 0, 1],
      onComplete: () => {
        onSwipe(direction);
      },
    });
  };

  return (
    <motion.div
      ref={cardRef}
      style={{
        x,
        rotate,
      }}
      drag={!isProcessing && !exitDirection ? "x" : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.85}
      onDragEnd={handleDragEnd}
      whileTap={{ cursor: "grabbing" }}
      className="relative w-full max-w-sm mx-auto cursor-grab touch-none select-none z-20"
    >
      {/* Dynamic "LIKE" Indicator Badge */}
      <motion.div
        style={{
          opacity: likeOpacity,
          scale: likeScale,
        }}
        className="pointer-events-none absolute top-6 left-6 z-30 flex items-center gap-1.5 rounded-2xl border-4 border-coy-pink bg-white/95 px-4 py-1.5 shadow-lg -rotate-12 backdrop-blur-sm"
      >
        <Heart className="h-6 w-6 fill-coy-pink text-coy-pink" />
        <span className="text-xl font-black tracking-wider text-coy-pink uppercase">
          LIKE
        </span>
      </motion.div>

      {/* Dynamic "PASS" Indicator Badge */}
      <motion.div
        style={{
          opacity: passOpacity,
          scale: passScale,
        }}
        className="pointer-events-none absolute top-6 right-6 z-30 flex items-center gap-1.5 rounded-2xl border-4 border-rose-600 bg-white/95 px-4 py-1.5 shadow-lg rotate-12 backdrop-blur-sm"
      >
        <X className="h-6 w-6 stroke-[3.5] text-rose-600" />
        <span className="text-xl font-black tracking-wider text-rose-600 uppercase">
          PASS
        </span>
      </motion.div>

      {/* Profile Card Contents */}
      <ProfileCard profile={profile} />
    </motion.div>
  );
}
