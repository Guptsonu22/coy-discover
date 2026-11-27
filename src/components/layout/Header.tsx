import { Sparkles } from "lucide-react";

interface HeaderProps {
  activeTab: string;
  matchesCount?: number;
}

export function Header({ activeTab, matchesCount = 0 }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b-2 border-coy-black bg-white px-5">
      {/* Brand Logo */}
      <div className="flex items-center gap-1.5">
        <span className="font-extrabold text-2xl tracking-tight text-coy-black lowercase font-sans">
          coy
        </span>
        <span className="h-2 w-2 rounded-full bg-coy-pink animate-pulse" />
      </div>

      {/* Screen Indicator / Status */}
      <div className="flex items-center gap-2">
        {activeTab === "discover" && (
          <div className="flex items-center gap-1.5 rounded-full border border-coy-black bg-lavender px-3 py-1 text-xs font-semibold text-coy-black">
            <Sparkles className="h-3 w-3 text-coy-pink" />
            <span>Discover</span>
          </div>
        )}
        {activeTab === "matches" && (
          <div className="flex items-center gap-1 rounded-full border border-coy-black bg-lavender px-3 py-1 text-xs font-semibold text-coy-black">
            <span>{matchesCount}</span>
            <span className="text-coy-muted">Matches</span>
          </div>
        )}
        {activeTab === "home" && (
          <div className="rounded-full border border-coy-black bg-lavender px-3 py-1 text-xs font-semibold text-coy-black">
            <span>Home</span>
          </div>
        )}
      </div>
    </header>
  );
}
