"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  Compass,
  MapPin,
  GraduationCap,
  AlertCircle,
  RotateCcw,
  X,
  User,
  Heart,
} from "lucide-react";
import { Profile } from "@/types/profile";

interface MatchItem {
  matchId: string;
  matchedAt: string;
  profile: Profile;
}

interface MatchesScreenProps {
  onGoToDiscover?: () => void;
  refreshTrigger?: number;
}

export function MatchesScreen({
  onGoToDiscover,
  refreshTrigger = 0,
}: MatchesScreenProps) {
  const [matches, setMatches] = useState<MatchItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedProfile, setSelectedProfile] = useState<Profile | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const fetchMatches = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch("/matches", { cache: "no-store" });
      const data = await res.json();

      if (res.ok) {
        const list = Array.isArray(data) ? data : data.data || [];
        setMatches(list);
      } else {
        setError(data.error || "Failed to load mutual matches");
      }
    } catch {
      setError("Unable to connect to the server. Please check your network.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let isMounted = true;

    async function loadMatchesData() {
      try {
        const res = await fetch("/matches", { cache: "no-store" });
        const data = await res.json();
        if (isMounted) {
          if (res.ok) {
            const list = Array.isArray(data) ? data : data.data || [];
            setMatches(list);
          } else {
            setError(data.error || "Failed to load mutual matches");
          }
        }
      } catch {
        if (isMounted) {
          setError("Unable to connect to the server. Please check your network.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadMatchesData();
    return () => {
      isMounted = false;
    };
  }, [refreshTrigger]);

  const handleImageError = (profileId: string) => {
    setFailedImages((prev) => ({ ...prev, [profileId]: true }));
  };

  // 1. Loading State (Skeleton cards)
  if (loading) {
    return (
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-4">
          <div className="h-7 w-28 rounded-lg bg-lavender border border-coy-black/10 animate-pulse" />
          <div className="mt-1 h-3.5 w-44 rounded-md bg-lavender border border-coy-black/10 animate-pulse" />
        </div>

        <div className="space-y-3.5">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="flex items-center gap-4 rounded-2xl border-2 border-coy-black bg-white p-3.5 coy-shadow-sm animate-pulse"
            >
              <div className="h-16 w-16 rounded-xl border-2 border-coy-black bg-lavender flex-shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-32 rounded bg-lavender" />
                <div className="h-3 w-24 rounded bg-lavender" />
                <div className="flex gap-1.5 pt-1">
                  <div className="h-5 w-14 rounded-full bg-lavender" />
                  <div className="h-5 w-16 rounded-full bg-lavender" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 2. Error State (With Retry CTA)
  if (error) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
        <div className="w-full max-w-sm rounded-3xl border-2 border-coy-black bg-rose-50 p-8 coy-shadow-md">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-coy-black bg-white text-rose-600 coy-shadow-sm">
            <AlertCircle className="h-7 w-7" />
          </div>

          <h3 className="mt-4 text-lg font-black text-coy-black">
            Failed to Load Matches
          </h3>

          <p className="mt-1 text-xs text-coy-muted leading-relaxed">{error}</p>

          <button
            onClick={fetchMatches}
            className="mt-5 inline-flex items-center gap-1.5 rounded-full border-2 border-coy-black bg-white px-5 py-2 text-xs font-bold text-coy-black coy-shadow-sm coy-shadow-hover transition-all"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Try Again</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col p-5 relative">
      {/* Page Title & Count Badge */}
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-coy-black">
            Matches
          </h1>
          <p className="text-xs text-coy-muted font-medium mt-0.5">
            Mutual connections only
          </p>
        </div>

        {matches.length > 0 && (
          <span className="flex items-center gap-1 rounded-full border-2 border-coy-black bg-coy-pink-light px-3 py-1 text-xs font-black text-coy-pink coy-shadow-sm">
            <Heart className="h-3.5 w-3.5 fill-coy-pink" />
            <span>{matches.length} Mutual</span>
          </span>
        )}
      </div>

      {/* 3. Empty State (When no matches exist) */}
      {matches.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center text-center p-4">
          <div className="w-full max-w-sm rounded-3xl border-2 border-coy-black bg-lavender p-8 coy-shadow-md">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-coy-black bg-coy-pink-light coy-shadow-sm text-coy-pink">
              <Sparkles className="h-8 w-8 stroke-[2.5]" />
            </div>

            <h3 className="mt-5 text-xl font-black text-coy-black tracking-tight">
              No matches yet
            </h3>

            <p className="mt-2 text-sm text-coy-muted leading-relaxed">
              When you and someone else both like each other, they will appear
              here. Un-reciprocated likes remain 100% confidential.
            </p>

            {onGoToDiscover && (
              <button
                onClick={onGoToDiscover}
                className="mt-6 inline-flex items-center gap-2 rounded-full border-2 border-coy-black bg-coy-pink px-6 py-2.5 text-xs font-black text-white coy-shadow-sm coy-shadow-hover transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-coy-pink"
              >
                <Compass className="h-4 w-4" />
                <span>Start Discovering</span>
              </button>
            )}
          </div>
        </div>
      ) : (
        /* 4. Mutual Matches List */
        <div className="grid grid-cols-1 gap-3.5 pb-6">
          {matches.map((item, index) => {
            const p = item.profile;
            if (!p) return null;

            const isImageFailed = failedImages[p.id];
            const isCollege =
              p.location.toLowerCase().includes("university") ||
              p.location.toLowerCase().includes("college") ||
              p.location.toLowerCase().includes("iit") ||
              p.location.toLowerCase().includes("bits");

            return (
              <motion.div
                key={item.matchId}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: index * 0.04 }}
                onClick={() => setSelectedProfile(p)}
                className="group flex items-center gap-4 rounded-2xl border-2 border-coy-black bg-white p-3.5 coy-shadow-sm coy-shadow-hover cursor-pointer transition-all hover:bg-lavender-light"
              >
                {/* Photo / Avatar */}
                <div className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-xl border-2 border-coy-black bg-lavender flex items-center justify-center">
                  {!isImageFailed ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={p.photo}
                      alt={p.name}
                      className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                      onError={() => handleImageError(p.id)}
                    />
                  ) : (
                    <User className="h-8 w-8 text-coy-pink" />
                  )}
                </div>

                {/* Info Container */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-extrabold text-coy-black truncate">
                      {p.name}, {p.age}
                    </h3>
                    <span className="text-[10px] font-bold text-coy-pink uppercase bg-coy-pink-light px-2 py-0.5 rounded-full border border-coy-black">
                      Mutual
                    </span>
                  </div>

                  {/* City / College Location */}
                  <p className="flex items-center gap-1 text-xs text-coy-muted mt-0.5 truncate">
                    {isCollege ? (
                      <GraduationCap className="h-3 w-3 text-coy-pink flex-shrink-0" />
                    ) : (
                      <MapPin className="h-3 w-3 text-coy-pink flex-shrink-0" />
                    )}
                    <span className="truncate">{p.city}</span>
                    {p.college && (
                      <span className="text-[11px] text-coy-muted truncate">
                        • {p.college}
                      </span>
                    )}
                  </p>

                  {/* Interests Pills */}
                  <div className="flex flex-wrap gap-1 mt-2">
                    {p.interests.slice(0, 3).map((interest) => (
                      <span
                        key={interest}
                        className="rounded-full border border-coy-black bg-lavender px-2 py-0.5 text-[10px] font-bold text-coy-black"
                      >
                        {interest}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* 5. Matched Profile Detail Modal */}
      <AnimatePresence>
        {selectedProfile && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: "spring", stiffness: 350, damping: 25 }}
              className="relative w-full max-w-sm rounded-[36px] border-2 border-coy-black bg-white overflow-hidden coy-shadow-md z-10"
            >
              {/* Close Button */}
              <button
                onClick={() => setSelectedProfile(null)}
                className="absolute top-4 right-4 z-20 flex h-9 w-9 items-center justify-center rounded-full border-2 border-coy-black bg-white/90 text-coy-black coy-shadow-sm transition-transform hover:scale-105"
                aria-label="Close Profile"
              >
                <X className="h-5 w-5" />
              </button>

              {/* Cover Photo */}
              <div className="relative aspect-[4/5] w-full overflow-hidden bg-lavender border-b-2 border-coy-black">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={selectedProfile.photo}
                  alt={selectedProfile.name}
                  className="h-full w-full object-cover object-top"
                />
                <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/70 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 text-white">
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/40 bg-coy-pink px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-white mb-1.5">
                    Mutual Connection
                  </span>
                  <h2 className="text-2xl font-black tracking-tight">
                    {selectedProfile.name}, {selectedProfile.age}
                  </h2>
                  <p className="flex items-center gap-1 text-xs text-white/90 mt-0.5">
                    <MapPin className="h-3.5 w-3.5 text-coy-pink" />
                    <span>{selectedProfile.city}</span>
                    {selectedProfile.college && (
                      <span>• {selectedProfile.college}</span>
                    )}
                  </p>
                </div>
              </div>

              {/* Details & Bio */}
              <div className="bg-lavender p-5 space-y-3.5">
                <div>
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-coy-muted mb-1">
                    About
                  </h4>
                  <p className="text-sm font-medium leading-relaxed text-coy-black">
                    {selectedProfile.bio}
                  </p>
                </div>

                <div>
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-coy-muted mb-1.5">
                    Shared Interests
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedProfile.interests.map((interest) => (
                      <span
                        key={interest}
                        className="rounded-full border border-coy-black bg-white px-3 py-1 text-xs font-bold text-coy-black coy-shadow-sm"
                      >
                        {interest}
                      </span>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => setSelectedProfile(null)}
                  className="w-full mt-2 rounded-full border-2 border-coy-black bg-coy-pink py-2.5 text-xs font-black text-white coy-shadow-sm coy-shadow-hover transition-all"
                >
                  Close Profile
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
