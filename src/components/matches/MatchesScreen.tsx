"use client";

import { useEffect, useState } from "react";
import { Sparkles, Compass, Loader2, MapPin, GraduationCap } from "lucide-react";
import { Profile } from "@/types/profile";

interface MatchItem {
  matchId: string;
  matchedAt: string;
  profile: Profile;
}

interface MatchesScreenProps {
  onGoToDiscover?: () => void;
}

export function MatchesScreen({ onGoToDiscover }: MatchesScreenProps) {
  const [matches, setMatches] = useState<MatchItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;
    async function loadMatches() {
      try {
        const res = await fetch("/matches", { cache: "no-store" });
        const data = await res.json();
        if (isMounted && res.ok) {
          const list = Array.isArray(data) ? data : data.data || [];
          setMatches(list);
        }
      } catch (err) {
        console.error("Fetch matches error:", err);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadMatches();
    return () => {
      isMounted = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
        <div className="w-full max-w-sm rounded-3xl border-2 border-coy-black bg-lavender p-8 coy-shadow-md animate-pulse">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-coy-black bg-white text-coy-pink">
            <Loader2 className="h-7 w-7 animate-spin" />
          </div>
          <h3 className="mt-4 text-base font-black text-coy-black">
            Loading your matches...
          </h3>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col p-5">
      {/* Page Title */}
      <div className="mb-4">
        <h1 className="text-2xl font-black tracking-tight text-coy-black">
          Matches
        </h1>
        <p className="text-xs text-coy-muted font-medium mt-0.5">
          Mutual likes will appear here privately
        </p>
      </div>

      {/* When No Matches: Proper Empty State */}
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
              here. Remember, likes stay completely confidential until it&apos;s mutual!
            </p>

            {onGoToDiscover && (
              <button
                onClick={onGoToDiscover}
                className="mt-6 inline-flex items-center gap-2 rounded-full border-2 border-coy-black bg-coy-pink px-6 py-2.5 text-xs font-bold text-white coy-shadow-sm coy-shadow-hover transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-coy-pink"
              >
                <Compass className="h-4 w-4" />
                <span>Start Discovering</span>
              </button>
            )}
          </div>
        </div>
      ) : (
        /* Matches Grid */
        <div className="grid grid-cols-1 gap-3.5 pb-6">
          {matches.map((item) => {
            const p = item.profile;
            if (!p) return null;

            const isCollege =
              p.location.toLowerCase().includes("university") ||
              p.location.toLowerCase().includes("college") ||
              p.location.toLowerCase().includes("iit") ||
              p.location.toLowerCase().includes("bits");

            return (
              <div
                key={item.matchId}
                className="flex items-center gap-4 rounded-2xl border-2 border-coy-black bg-white p-3.5 coy-shadow-sm coy-shadow-hover transition-all"
              >
                {/* Avatar with black border */}
                <div className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-xl border-2 border-coy-black bg-lavender">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={p.photo}
                    alt={p.name}
                    className="h-full w-full object-cover"
                  />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-extrabold text-coy-black truncate">
                      {p.name}, {p.age}
                    </h3>
                    <span className="text-[10px] font-bold text-coy-pink uppercase bg-coy-pink-light px-2 py-0.5 rounded-full border border-coy-black">
                      Match
                    </span>
                  </div>

                  <p className="flex items-center gap-1 text-xs text-coy-muted mt-0.5 truncate">
                    {isCollege ? (
                      <GraduationCap className="h-3 w-3 text-coy-pink flex-shrink-0" />
                    ) : (
                      <MapPin className="h-3 w-3 text-coy-pink flex-shrink-0" />
                    )}
                    <span className="truncate">{p.location}</span>
                  </p>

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
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
