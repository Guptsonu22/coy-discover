"use client";

import { useEffect } from "react";
import { X, Heart, Loader2 } from "lucide-react";

interface ActionButtonsProps {
  onPass?: () => void;
  onLike?: () => void;
  disabled?: boolean;
  isProcessing?: boolean;
}

export function ActionButtons({
  onPass,
  onLike,
  disabled = false,
  isProcessing = false,
}: ActionButtonsProps) {
  // Optional keyboard navigation (ArrowLeft = Pass, ArrowRight = Like)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (disabled || isProcessing) return;
      if (
        document.activeElement?.tagName === "INPUT" ||
        document.activeElement?.tagName === "TEXTAREA"
      ) {
        return;
      }

      if (e.key === "ArrowLeft") {
        e.preventDefault();
        onPass?.();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        onLike?.();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onPass, onLike, disabled, isProcessing]);

  const isButtonDisabled = disabled || isProcessing;

  return (
    <div className="flex items-center justify-center gap-6 py-3">
      {/* Pass Button */}
      <button
        onClick={onPass}
        disabled={isButtonDisabled}
        aria-label="Pass on profile (or press Left Arrow)"
        title="Pass (Left Arrow)"
        className="group relative flex h-16 w-16 items-center justify-center rounded-full border-2 border-coy-black bg-white text-coy-black coy-shadow-md coy-shadow-hover transition-all duration-150 hover:bg-rose-50 hover:border-rose-600 hover:text-rose-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-coy-pink disabled:opacity-40 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none"
      >
        <X className="h-7 w-7 stroke-[3] transition-transform duration-150 group-hover:scale-110" />
      </button>

      {/* Like Button */}
      <button
        onClick={onLike}
        disabled={isButtonDisabled}
        aria-label="Like profile (or press Right Arrow)"
        title="Like (Right Arrow)"
        className="group relative flex h-16 w-16 items-center justify-center rounded-full border-2 border-coy-black bg-coy-pink text-white coy-shadow-md coy-shadow-hover transition-all duration-150 hover:bg-coy-pink-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-coy-pink disabled:opacity-40 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none"
      >
        {isProcessing ? (
          <Loader2 className="h-6 w-6 animate-spin text-white" />
        ) : (
          <Heart className="h-7 w-7 fill-white stroke-[2.5] transition-transform duration-150 group-hover:scale-110" />
        )}
      </button>
    </div>
  );
}
