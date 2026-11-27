"use client";

import { useEffect, useState, useRef } from "react";
import { Profile, SwipeResponse } from "@/types/profile";
import { SwipeCard } from "./SwipeCard";
import { ProfileCard } from "./ProfileCard";
import { ActionButtons } from "./ActionButtons";
import { MatchModal } from "./MatchModal";
import { Compass, RotateCcw, AlertCircle, Loader2 } from "lucide-react";

interface DiscoverScreenProps {
  onMatchCreated?: (matchProfile: Profile) => void;
  onGoToMatches?: () => void;
}

export function DiscoverScreen({
  onMatchCreated,
  onGoToMatches,
}: DiscoverScreenProps) {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [activeMatch, setActiveMatch] = useState<Profile | null>(null);

  // Ref to prevent double-firing in rapid succession
  const isSwipingRef = useRef(false);

  const fetchFeed = async () => {
    try {
      setError(null);
      const res = await fetch("/api/feed", { cache: "no-store" });
      const data = await res.json();

      if (data.success && Array.isArray(data.data)) {
        setProfiles(data.data);
      } else {
        setError(data.error || "Failed to load discovery feed");
      }
    } catch (err) {
      console.error("Fetch feed error:", err);
      setError("Unable to connect to the server. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let isMounted = true;
    async function loadInitialFeed() {
      try {
        const res = await fetch("/api/feed", { cache: "no-store" });
        const data = await res.json();
        if (isMounted) {
          if (data.success && Array.isArray(data.data)) {
            setProfiles(data.data);
          } else {
            setError(data.error || "Failed to load discovery feed");
          }
        }
      } catch (err) {
        if (isMounted) {
          console.error("Initial load error:", err);
          setError("Unable to connect to the server. Please check your connection.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadInitialFeed();
    return () => {
      isMounted = false;
    };
  }, []);

  // Execute swipe logic and save to backend
  const handleSwipe = async (direction: "LIKE" | "PASS") => {
    if (isSwipingRef.current || profiles.length === 0) return;

    const currentProfile = profiles[0];
    isSwipingRef.current = true;
    setIsProcessing(true);

    // Optimistically advance to next profile in queue
    setProfiles((prev) => prev.slice(1));

    try {
      const res = await fetch("/api/swipe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetUserId: currentProfile.userId,
          direction,
        }),
      });

      const result: SwipeResponse = await res.json();

      if (result.success && result.isMatch && result.matchProfile) {
        setActiveMatch(result.matchProfile);
        onMatchCreated?.(result.matchProfile);
      }
    } catch (err) {
      console.error("Error submitting swipe:", err);
    } finally {
      setIsProcessing(false);
      isSwipingRef.current = false;
    }
  };

  // Reset feed via backend
  const handleResetFeed = async () => {
    try {
      setIsProcessing(true);
      await fetch("/api/seed/reset", { method: "POST" });
      setLoading(true);
      await fetchFeed();
    } catch (err) {
      console.error("Reset feed error:", err);
    } finally {
      setIsProcessing(false);
    }
  };

  // 1. Loading State
  if (loading) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
        <div className="w-full max-w-sm rounded-3xl border-2 border-coy-black bg-lavender p-8 coy-shadow-md animate-pulse">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-coy-black bg-white text-coy-pink">
            <Loader2 className="h-7 w-7 animate-spin" />
          </div>
          <h3 className="mt-5 text-lg font-black text-coy-black">
            Finding nearby profiles...
          </h3>
          <p className="mt-1 text-xs text-coy-muted">
            Curating your Coy discovery deck
          </p>
        </div>
      </div>
    );
  }

  // 2. Error State
  if (error) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
        <div className="w-full max-w-sm rounded-3xl border-2 border-coy-black bg-rose-50 p-8 coy-shadow-md">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-coy-black bg-white text-rose-600">
            <AlertCircle className="h-7 w-7" />
          </div>
          <h3 className="mt-4 text-lg font-black text-coy-black">
            Oops, something went wrong
          </h3>
          <p className="mt-1 text-xs text-coy-muted">{error}</p>
          <button
            onClick={() => {
              setLoading(true);
              fetchFeed();
            }}
            className="mt-5 inline-flex items-center gap-1.5 rounded-full border-2 border-coy-black bg-white px-5 py-2 text-xs font-bold text-coy-black coy-shadow-sm coy-shadow-hover transition-all"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Try Again</span>
          </button>
        </div>
      </div>
    );
  }

  // 3. Attractive Empty State
  if (profiles.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
        <div className="w-full max-w-sm rounded-3xl border-2 border-coy-black bg-lavender p-8 coy-shadow-md">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-coy-black bg-white text-coy-pink coy-shadow-sm">
            <Compass className="h-8 w-8 stroke-[2.5]" />
          </div>

          <h3 className="mt-5 text-2xl font-black text-coy-black tracking-tight">
            You&apos;re All Caught Up!
          </h3>

          <p className="mt-2 text-xs text-coy-muted leading-relaxed">
            You have reviewed all available profiles in your deck. Check your
            Matches tab to see mutual connections or reset to explore again.
          </p>

          <div className="mt-6 flex flex-col gap-2.5">
            {onGoToMatches && (
              <button
                onClick={onGoToMatches}
                className="w-full rounded-full border-2 border-coy-black bg-coy-pink py-2.5 px-4 text-xs font-black text-white coy-shadow-sm coy-shadow-hover transition-all"
              >
                View Matches
              </button>
            )}

            <button
              onClick={handleResetFeed}
              disabled={isProcessing}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full border-2 border-coy-black bg-white py-2.5 px-4 text-xs font-bold text-coy-black coy-shadow-sm coy-shadow-hover transition-all hover:bg-lavender disabled:opacity-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Discover Deck</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const activeProfile = profiles[0];
  const peekProfile = profiles.length > 1 ? profiles[1] : null;

  return (
    <div className="flex flex-1 flex-col justify-between p-4 sm:p-5 relative overflow-hidden">
      {/* Match Celebration Modal */}
      <MatchModal
        isOpen={Boolean(activeMatch)}
        matchedProfile={activeMatch}
        onKeepSwiping={() => setActiveMatch(null)}
        onViewMatches={() => {
          setActiveMatch(null);
          onGoToMatches?.();
        }}
      />

      {/* Card Stack Deck Area */}
      <div className="relative flex-1 flex items-center justify-center my-auto min-h-[500px]">
        {/* Peek Card (Directly underneath active card) */}
        {peekProfile && (
          <div
            className="absolute inset-x-0 mx-auto w-full max-w-sm pointer-events-none select-none z-10 transition-transform duration-200"
            style={{
              transform: "scale(0.96) translateY(8px)",
              opacity: 0.85,
            }}
          >
            <ProfileCard profile={peekProfile} />
          </div>
        )}

        {/* Top Active Swipe Card */}
        <SwipeCard
          key={activeProfile.id}
          profile={activeProfile}
          onSwipe={handleSwipe}
          isProcessing={isProcessing}
        />
      </div>

      {/* Desktop / Touch Action Buttons */}
      <ActionButtons
        onPass={() => handleSwipe("PASS")}
        onLike={() => handleSwipe("LIKE")}
        disabled={profiles.length === 0}
        isProcessing={isProcessing}
      />
    </div>
  );
}
