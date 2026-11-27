import { Profile } from "@/types/profile";
import { ProfileCard } from "./ProfileCard";
import { ActionButtons } from "./ActionButtons";
import { Compass } from "lucide-react";

interface DiscoverScreenProps {
  currentProfile?: Profile | null;
  onPass?: () => void;
  onLike?: () => void;
  onResetFeed?: () => void;
}

export function DiscoverScreen({
  currentProfile,
  onPass,
  onLike,
  onResetFeed,
}: DiscoverScreenProps) {
  if (!currentProfile) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
        <div className="w-full max-w-sm rounded-3xl border-2 border-coy-black bg-lavender p-8 coy-shadow-md">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-coy-black bg-white coy-shadow-sm text-coy-pink">
            <Compass className="h-8 w-8 stroke-[2.5]" />
          </div>

          <h3 className="mt-5 text-2xl font-black text-coy-black tracking-tight">
            You&apos;re All Caught Up!
          </h3>

          <p className="mt-2 text-sm text-coy-muted leading-relaxed">
            There are no new profiles to discover right now. Check your Matches
            tab or reset the feed.
          </p>

          {onResetFeed && (
            <button
              onClick={onResetFeed}
              className="mt-6 inline-flex items-center justify-center rounded-full border-2 border-coy-black bg-coy-pink px-6 py-2.5 text-xs font-bold text-white coy-shadow-sm coy-shadow-hover transition-all"
            >
              Reset Discover Deck
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
      {/* Active Profile Card */}
      <div className="flex-1 flex items-center justify-center">
        <ProfileCard profile={currentProfile} />
      </div>

      {/* Action Controls */}
      <ActionButtons onPass={onPass} onLike={onLike} />
    </div>
  );
}
