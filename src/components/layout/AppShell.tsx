"use client";

import { useState } from "react";
import { TabType, Profile } from "@/types/profile";
import { Header } from "./Header";
import { BottomNav } from "./BottomNav";
import { HomeScreen } from "@/components/home/HomeScreen";
import { DiscoverScreen } from "@/components/discover/DiscoverScreen";
import { MatchesScreen } from "@/components/matches/MatchesScreen";

const INITIAL_PROFILE: Profile = {
  id: "profile_sample_1",
  name: "Aanya Verma",
  age: 22,
  photo:
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80",
  bio: "Architecture undergrad. Big fan of weekend film festivals, specialty coffee roasters, and clay pottery.",
  location: "Delhi University",
  interests: ["Architecture", "Cinema", "Specialty Coffee", "Pottery", "Indie Pop"],
};

export function AppShell() {
  const [activeTab, setActiveTab] = useState<TabType>("discover");
  const [currentProfile, setCurrentProfile] = useState<Profile | null>(
    INITIAL_PROFILE
  );

  const handlePass = () => {
    // Pure UI feedback without fake matching logic
    setCurrentProfile(null);
  };

  const handleLike = () => {
    // Pure UI feedback without fake matching logic
    setCurrentProfile(null);
  };

  const handleResetFeed = () => {
    setCurrentProfile(INITIAL_PROFILE);
  };

  return (
    <div className="min-h-screen bg-lavender-light flex flex-col items-center justify-center sm:py-8 sm:px-4">
      {/* Mobile-first Phone Chassis */}
      <div className="w-full sm:max-w-[430px] sm:min-h-[790px] h-screen sm:h-auto flex flex-col justify-between bg-white border-0 sm:border-2 sm:border-coy-black sm:rounded-[40px] sm:coy-shadow-md overflow-hidden relative">
        {/* Top Header */}
        <Header activeTab={activeTab} matchesCount={0} />

        {/* Tab View Contents */}
        <main className="flex-1 flex flex-col overflow-y-auto">
          {activeTab === "home" && <HomeScreen />}
          {activeTab === "discover" && (
            <DiscoverScreen
              currentProfile={currentProfile}
              onPass={handlePass}
              onLike={handleLike}
              onResetFeed={handleResetFeed}
            />
          )}
          {activeTab === "matches" && (
            <MatchesScreen onGoToDiscover={() => setActiveTab("discover")} />
          )}
        </main>

        {/* Persistent Bottom Navigation */}
        <BottomNav
          activeTab={activeTab}
          onTabChange={setActiveTab}
          matchesCount={0}
        />
      </div>
    </div>
  );
}
