import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { FaMapMarkerAlt } from "react-icons/fa";
import Loader from "./Loader";

const BATCH_SIZE = 4;

const ListingThumbnail = ({ src, alt }) => {
  const [imgLoading, setImgLoading] = useState(true);

  return (
    <div className="relative w-full h-44 sm:h-32 mb-2 border-b-2 border-gray-200 bg-gray-100 rounded overflow-hidden">
      {imgLoading && (
        <div className="absolute inset-0 flex items-center justify-center">
          <Loader size="sm" />
        </div>
      )}
      <img
        src={
          src ||
          "https://static.vecteezy.com/system/resources/previews/040/213/621/non_2x/cozy-family-home-outside-black-and-white-2d-line-cartoon-object-dwelling-house-housing-estate-living-building-isolated-outline-item-property-exterior-monochromatic-flat-spot-illustration-vector.jpg"
        }
        alt={alt}
        onLoad={() => setImgLoading(false)}
        onError={() => setImgLoading(false)}
        className={`w-full h-full object-cover rounded transition-opacity duration-300 ${
          imgLoading ? "opacity-0" : "opacity-100"
        }`}
      />
    </div>
  );
};

const MyListings = ({ listings = [], loading = false }) => {
  const [visibleCount, setVisibleCount] = useState(BATCH_SIZE);
  const [loadingMore, setLoadingMore] = useState(false);
  const [isHorizontal, setIsHorizontal] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth >= 640 : false
  );
  const listRef = useRef(null);
  const sentinelRef = useRef(null);
  const timerRef = useRef(null);
  const loadingMoreRef = useRef(false);

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    loadingMoreRef.current = false;
    setVisibleCount(BATCH_SIZE);
    setLoadingMore(false);
  }, [listings]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 640px)");
    const updateMode = () => setIsHorizontal(media.matches);
    updateMode();
    media.addEventListener("change", updateMode);
    return () => media.removeEventListener("change", updateMode);
  }, []);

  const hasMore = visibleCount < listings.length;

  useEffect(() => {
    if (!hasMore || loading) return;
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry?.isIntersecting && !loadingMoreRef.current) {
          loadingMoreRef.current = true;
          setLoadingMore(true);
          timerRef.current = setTimeout(() => {
            setVisibleCount((prev) =>
              Math.min(prev + BATCH_SIZE, listings.length)
            );
            loadingMoreRef.current = false;
            setLoadingMore(false);
          }, 350);
        }
      },
      {
        root: isHorizontal ? listRef.current : null,
        threshold: 0.1,
      }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, loading, isHorizontal, listings.length, visibleCount]);

  const visibleListings = listings.slice(0, visibleCount);

  return (
    <div className="max-w-4xl mx-auto mb-8 p-4 sm:p-6 bg-white rounded-lg shadow-lg">
      {loading ? (
        <Loader size="md" label="Loading your listings..." className="py-6" />
      ) : listings.length > 0 ? (
        <ul
          ref={listRef}
          className="flex flex-col sm:flex-row gap-4 sm:overflow-x-auto sm:pb-4"
        >
          {visibleListings.map((listing) => (
            <li
              key={listing._id}
              className="w-full sm:w-[230px] sm:shrink-0 border border-gray-300 rounded-lg p-3 bg-white shadow-sm"
            >
              <ListingThumbnail
                src={listing.images?.[0]}
                alt={listing.title || "Listing Image"}
              />
              <Link
                to={`/listing/${listing._id}`}
                className="block truncate text-blue-500 font-semibold capitalize hover:underline"
              >
                {listing.title || "Untitled Listing"}
              </Link>

              <p className="text-gray-600 text-sm mt-1 line-clamp-2">
                {listing.description || "No description available."}
              </p>

              <p className="flex items-center gap-1 text-gray-700 text-sm mt-2 capitalize">
                <FaMapMarkerAlt className="text-red-500 shrink-0" />
                <span className="truncate">{listing.location || "Unknown"}</span>
              </p>

              <p className="text-gray-800 font-bold mt-1 italic">
                ₹{listing.price.toLocaleString()}
                {listing.availableFor === "rent" ? "/month" : ""}
              </p>
            </li>
          ))}

          {hasMore && (
            <li
              ref={sentinelRef}
              className="w-full sm:w-[140px] sm:shrink-0 py-4 sm:py-0 flex items-center justify-center"
            >
              <Loader
                size="md"
                label={loadingMore ? "Loading..." : "Scroll for more"}
              />
            </li>
          )}
        </ul>
      ) : (
        <p className="text-center text-gray-600">
          You do not have any listing!
        </p>
      )}
    </div>
  );
};

export default MyListings;
