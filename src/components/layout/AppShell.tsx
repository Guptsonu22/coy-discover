"use client";

import { useState, useEffect } from "react";
import { TabType } from "@/types/profile";
import { Header } from "./Header";
import { BottomNav } from "./BottomNav";
import { HomeScreen } from "@/components/home/HomeScreen";
import { DiscoverScreen } from "@/components/discover/DiscoverScreen";
import { MatchesScreen } from "@/components/matches/MatchesScreen";

export function AppShell() {
  const [activeTab, setActiveTab] = useState<TabType>("discover");
  const [matchesCount, setMatchesCount] = useState<number>(0);

  useEffect(() => {
    let isMounted = true;
    async function loadMatchesCount() {
      try {
        const res = await fetch("/matches", { cache: "no-store" });
        const data = await res.json();
        if (isMounted && res.ok) {
          const list = Array.isArray(data) ? data : data.data || [];
          setMatchesCount(list.length);
        }
      } catch (err) {
        console.error("Failed to fetch matches count:", err);
      }
    }

    loadMatchesCount();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleMatchCreated = () => {
    setMatchesCount((prev) => prev + 1);
  };

  return (
    <div className="min-h-screen bg-lavender-light flex flex-col items-center justify-center sm:py-8 sm:px-4">
      {/* Mobile-first Phone Chassis */}
      <div className="w-full sm:max-w-[430px] sm:min-h-[790px] h-screen sm:h-auto flex flex-col justify-between bg-white border-0 sm:border-2 sm:border-coy-black sm:rounded-[40px] sm:coy-shadow-md overflow-hidden relative">
        {/* Top Header */}
        <Header activeTab={activeTab} matchesCount={matchesCount} />

        {/* Tab View Contents */}
        <main className="flex-1 flex flex-col overflow-y-auto">
          {activeTab === "home" && <HomeScreen />}
          {activeTab === "discover" && (
            <DiscoverScreen
              onMatchCreated={handleMatchCreated}
              onGoToMatches={() => setActiveTab("matches")}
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
          matchesCount={matchesCount}
        />
      </div>
    </div>
  );
}
