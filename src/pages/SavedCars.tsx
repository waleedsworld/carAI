import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import TrustedBanner from "@/components/TrustedBanner";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SaveCarButton } from "@/components/SaveCarButton";
import { useSavedCars } from "@/hooks/use-saved-cars";
import { Heart, Loader } from "lucide-react";

// A saved listing only needs a lightweight shape for the card grid.
interface SavedListing {
  id: string;
  title: string | null;
  make: string | null;
  model: string | null;
  year: number | null;
  price: number | null;
  mileage: number | null;
  location: string | null;
  images: string[] | string | null;
}

const formatPrice = (price: number | null) => {
  if (price == null) return "Price on request";
  return new Intl.NumberFormat("en-AU", {
    style: "currency",
    currency: "AUD",
    maximumFractionDigits: 0,
  }).format(price);
};

const getCarTitle = (car: SavedListing): string => {
  if (car.title) return car.title;
  const parts = [car.year, car.make, car.model].filter(Boolean);
  return parts.length ? parts.join(" ") : "Unlisted Vehicle";
};

const getCover = (images: SavedListing["images"]): string | null => {
  if (Array.isArray(images)) return images[0] ?? null;
  if (typeof images === "string" && images) return images;
  return null;
};

/**
 * Saved Cars page — lists every listing the shopper has hearted. Ids come from
 * the localStorage-backed shortlist (useSavedCars); the listing data is fetched
 * fresh from Supabase so prices and availability stay current. Ids that no
 * longer resolve (removed listings) simply drop out of the grid.
 */
const SavedCars = () => {
  const { savedIds, count } = useSavedCars();
  const [listings, setListings] = useState<SavedListing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const fetchSaved = async () => {
      if (savedIds.length === 0) {
        setListings([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      const { data, error } = await supabase
        .from("car_listings")
        .select("id, title, make, model, year, price, mileage, location, images")
        .in("id", savedIds);

      if (cancelled) return;

      if (error) {
        console.error("Error loading saved cars:", error);
        setListings([]);
      } else {
        // Preserve the shopper's most-recently-saved-first ordering, which the
        // database `.in()` query does not guarantee on its own.
        const byId = new Map((data ?? []).map((row) => [row.id, row as SavedListing]));
        setListings(savedIds.map((id) => byId.get(id)).filter(Boolean) as SavedListing[]);
      }
      setLoading(false);
    };

    fetchSaved();
    return () => {
      cancelled = true;
    };
  }, [savedIds]);

  return (
    <div className="flex flex-col min-h-screen">
      <TrustedBanner />
      <Navbar />

      <main className="flex-grow container mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold mb-1 flex items-center gap-2">
            <Heart className="h-6 w-6 fill-red-500 text-red-500" />
            Saved Cars
          </h1>
          <p className="text-gray-600">
            {count === 0
              ? "You haven't saved any cars yet."
              : `${count} car${count === 1 ? "" : "s"} saved on this device`}
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <Loader className="w-8 h-8 animate-spin text-blue-600" />
          </div>
        ) : listings.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {listings.map((car) => (
              <Link to={`/listing/${car.id}`} key={car.id}>
                <Card className="h-full hover:shadow-lg transition-shadow overflow-hidden group">
                  <div className="relative">
                    <SaveCarButton
                      listingId={car.id}
                      listingTitle={getCarTitle(car)}
                      className="absolute top-2 right-2 z-10"
                    />
                    <div className="aspect-video bg-gray-100 overflow-hidden">
                      {getCover(car.images) ? (
                        <img
                          src={getCover(car.images) as string}
                          alt={getCarTitle(car)}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = "/placeholder.svg";
                          }}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gray-200">
                          <span className="text-gray-400">No image available</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <CardContent className="p-4">
                    <h3 className="font-semibold text-lg line-clamp-1">
                      {getCarTitle(car)}
                    </h3>
                    <p className="text-lg font-bold text-[#007ac8] mb-2">
                      {formatPrice(car.price)}
                    </p>
                    <div className="text-sm text-gray-600 space-y-1">
                      {car.year && <p>Year: {car.year}</p>}
                      {car.mileage != null && (
                        <p>Mileage: {car.mileage.toLocaleString()} km</p>
                      )}
                      {car.location && <p>Location: {car.location}</p>}
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <Heart className="h-10 w-10 mx-auto mb-3 text-gray-300" />
            <h3 className="text-lg font-semibold mb-2">No saved cars yet</h3>
            <p className="text-gray-600 mb-4">
              Tap the heart on any listing to keep it here for later.
            </p>
            <Link to="/search">
              <Button>Browse cars</Button>
            </Link>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default SavedCars;
