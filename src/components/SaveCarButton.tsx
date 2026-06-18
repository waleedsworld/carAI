import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSavedCars } from "@/hooks/use-saved-cars";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface SaveCarButtonProps {
  // Listing id to add to / remove from the shopper's shortlist.
  listingId: string;
  // Short label for the toast and accessible name (e.g. the car title).
  listingTitle?: string;
  // "icon" renders a compact heart-only toggle (for cards / overlays);
  // "button" renders a full-width labelled button (for detail pages).
  variant?: "icon" | "button";
  className?: string;
}

/**
 * Toggles a listing in the localStorage-backed Saved Cars shortlist.
 * Works for signed-out visitors and stays in sync everywhere via useSavedCars.
 */
export function SaveCarButton({
  listingId,
  listingTitle,
  variant = "icon",
  className,
}: SaveCarButtonProps) {
  const { isSaved, toggleSave } = useSavedCars();
  const saved = isSaved(listingId);

  const handleToggle = (event: React.MouseEvent) => {
    // Cards frequently wrap this button in a <Link>; stop the click from
    // navigating away when the shopper only meant to save the car.
    event.preventDefault();
    event.stopPropagation();

    const nowSaved = toggleSave(listingId);
    const label = listingTitle || "This car";
    toast({
      title: nowSaved ? "Saved" : "Removed",
      description: nowSaved
        ? `${label} was added to your saved cars.`
        : `${label} was removed from your saved cars.`,
      duration: 3000,
    });
  };

  if (variant === "icon") {
    return (
      <button
        type="button"
        onClick={handleToggle}
        aria-pressed={saved}
        aria-label={saved ? "Remove from saved cars" : "Save this car"}
        className={cn(
          "inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow-sm transition-colors hover:bg-white",
          className,
        )}
      >
        <Heart
          className={cn(
            "h-5 w-5 transition-colors",
            saved ? "fill-red-500 text-red-500" : "text-gray-600",
          )}
        />
      </button>
    );
  }

  return (
    <Button
      type="button"
      variant={saved ? "default" : "outline"}
      onClick={handleToggle}
      aria-pressed={saved}
      className={className}
    >
      <Heart className={cn("h-4 w-4", saved && "fill-current")} />
      {saved ? "Saved" : "Save car"}
    </Button>
  );
}

export default SaveCarButton;
