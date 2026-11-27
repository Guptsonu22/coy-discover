"use client";

import { useState } from "react";
import { MapPin, GraduationCap, User } from "lucide-react";
import { Profile } from "@/types/profile";

interface ProfileCardProps {
  profile: Profile;
}

export function ProfileCard({ profile }: ProfileCardProps) {
  const [imageError, setImageError] = useState(false);

  const isCollege =
    profile.location.toLowerCase().includes("university") ||
    profile.location.toLowerCase().includes("college") ||
    profile.location.toLowerCase().includes("iit") ||
    profile.location.toLowerCase().includes("bits") ||
    profile.location.toLowerCase().includes("campus");

  return (
    <div className="relative w-full max-w-sm mx-auto overflow-hidden rounded-3xl border-2 border-coy-black bg-white coy-shadow-md">
      {/* Profile Image with subtle top badge and gradient, with fallback handling */}
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-lavender border-b-2 border-coy-black flex items-center justify-center">
        {!imageError ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={profile.photo}
            alt={profile.name}
            className="h-full w-full object-cover object-top select-none pointer-events-none transition-opacity duration-200"
            loading="eager"
            onError={() => setImageError(true)}
          />
        ) : (
          /* Graceful Fallback if image fails to load */
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-b from-lavender to-lavender-border p-6 text-center">
            <div className="flex h-24 w-24 items-center justify-center rounded-3xl border-2 border-coy-black bg-white coy-shadow-sm text-coy-pink">
              <User className="h-12 w-12 stroke-[2.5]" />
            </div>
            <p className="mt-4 font-bold text-base text-coy-black">
              {profile.name}
            </p>
            <span className="mt-1 rounded-full border border-coy-black bg-white px-2.5 py-0.5 text-[10px] font-bold text-coy-muted uppercase tracking-wider">
              Photo preview unavailable
            </span>
          </div>
        )}

        {/* Location pill over image */}
        <div className="absolute top-4 left-4 z-10">
          <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-coy-black bg-white/95 px-3 py-1 text-xs font-bold text-coy-black backdrop-blur-sm coy-shadow-sm">
            {isCollege ? (
              <GraduationCap className="h-3.5 w-3.5 text-coy-pink" />
            ) : (
              <MapPin className="h-3.5 w-3.5 text-coy-pink" />
            )}
            <span>{profile.location}</span>
          </span>
        </div>

        {/* Bottom subtle gradient for text contrast */}
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/60 to-transparent" />

        {/* Floating Name & Age on photo */}
        <div className="absolute bottom-4 left-4 right-4 z-10 text-white">
          <h2 className="text-2xl font-black tracking-tight drop-shadow-sm">
            {profile.name},{" "}
            <span className="font-semibold text-xl">{profile.age}</span>
          </h2>
        </div>
      </div>

      {/* Profile Details (Soft lavender surface) */}
      <div className="bg-lavender p-5 space-y-4">
        {/* Short Bio */}
        <div>
          <p className="text-sm leading-relaxed text-coy-black font-medium">
            {profile.bio}
          </p>
        </div>

        {/* Interest Tags */}
        <div>
          <h4 className="text-[11px] font-bold uppercase tracking-wider text-coy-muted mb-2">
            Interests
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {profile.interests.map((interest) => (
              <span
                key={interest}
                className="inline-block rounded-full border border-coy-black bg-white px-3 py-1 text-xs font-semibold text-coy-black coy-shadow-sm transition-transform hover:-translate-y-0.5"
              >
                {interest}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
