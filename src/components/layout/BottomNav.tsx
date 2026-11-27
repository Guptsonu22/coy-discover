import { Home, Compass, Heart } from "lucide-react";
import { TabType } from "@/types/profile";

interface BottomNavProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  matchesCount?: number;
}

export function BottomNav({
  activeTab,
  onTabChange,
  matchesCount = 0,
}: BottomNavProps) {
  const tabs: { id: TabType; label: string; icon: typeof Home }[] = [
    { id: "home", label: "Home", icon: Home },
    { id: "discover", label: "Discover", icon: Compass },
    { id: "matches", label: "Matches", icon: Heart },
  ];

  return (
    <nav
      className="sticky bottom-0 z-40 w-full border-t-2 border-coy-black bg-white px-6 py-2 pb-safe"
      aria-label="Bottom Navigation"
      role="tablist"
    >
      <div className="flex items-center justify-around">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              role="tab"
              aria-selected={isActive}
              className={`relative flex flex-col items-center justify-center gap-1 py-1 px-4 rounded-2xl transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-coy-pink ${
                isActive
                  ? "text-coy-pink font-bold"
                  : "text-coy-muted hover:text-coy-black"
              }`}
            >
              <div
                className={`relative flex h-10 w-10 items-center justify-center rounded-2xl transition-all duration-200 ${
                  isActive
                    ? "bg-coy-pink-light border-2 border-coy-black coy-shadow-sm text-coy-pink scale-105"
                    : "hover:bg-lavender"
                }`}
              >
                <Icon
                  className={`h-5 w-5 ${
                    isActive ? "stroke-[2.5]" : "stroke-2"
                  }`}
                />
                {tab.id === "matches" && matchesCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-coy-pink text-[10px] font-bold text-white border border-coy-black">
                    {matchesCount}
                  </span>
                )}
              </div>
              <span className="text-[11px] tracking-tight">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
