import { X, Heart } from "lucide-react";

interface ActionButtonsProps {
  onPass?: () => void;
  onLike?: () => void;
  disabled?: boolean;
}

export function ActionButtons({
  onPass,
  onLike,
  disabled = false,
}: ActionButtonsProps) {
  return (
    <div className="flex items-center justify-center gap-6 py-4">
      {/* Pass Button */}
      <button
        onClick={onPass}
        disabled={disabled}
        aria-label="Pass on profile"
        className="group relative flex h-16 w-16 items-center justify-center rounded-full border-2 border-coy-black bg-white text-coy-black coy-shadow-md coy-shadow-hover transition-all duration-150 hover:bg-rose-50 hover:border-rose-600 hover:text-rose-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-coy-pink disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <X className="h-7 w-7 stroke-[3] transition-transform duration-150 group-hover:scale-110" />
      </button>

      {/* Like Button */}
      <button
        onClick={onLike}
        disabled={disabled}
        aria-label="Like profile"
        className="group relative flex h-16 w-16 items-center justify-center rounded-full border-2 border-coy-black bg-coy-pink text-white coy-shadow-md coy-shadow-hover transition-all duration-150 hover:bg-coy-pink-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-coy-pink disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <Heart className="h-7 w-7 fill-white stroke-[2.5] transition-transform duration-150 group-hover:scale-110" />
      </button>
    </div>
  );
}
