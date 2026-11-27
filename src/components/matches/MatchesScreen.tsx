import { Sparkles, Compass } from "lucide-react";

interface MatchesScreenProps {
  onGoToDiscover?: () => void;
}

export function MatchesScreen({ onGoToDiscover }: MatchesScreenProps) {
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

      {/* Polished Empty State */}
      <div className="flex flex-1 flex-col items-center justify-center text-center p-4">
        <div className="w-full max-w-sm rounded-3xl border-2 border-coy-black bg-lavender p-8 coy-shadow-md">
          {/* Lavender container with Pink Icon */}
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
    </div>
  );
}
