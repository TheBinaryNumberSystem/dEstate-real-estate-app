import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MdLocationOn } from "react-icons/md";
import { FaArrowRotateRight } from "react-icons/fa6";
import { FaBed, FaParking, FaWifi } from "react-icons/fa";
import { MdSportsGymnastics } from "react-icons/md";
import { FaPersonSwimming } from "react-icons/fa6";
import { CgMoreO } from "react-icons/cg";
import { FaShower } from "react-icons/fa";
import Loader from "./Loader";

function BlurListingCard({ listing, availableFor, onClick }) {
  const [imgLoading, setImgLoading] = useState(true);
  const amenitiesMap = {
    parking: { icon: <FaParking />, label: "Parking" },
    gym: { icon: <MdSportsGymnastics />, label: "Gym" },
    internet: { icon: <FaWifi />, label: "Wifi" },
    swimmingPool: { icon: <FaPersonSwimming />, label: "Pool" },
  };

  const navigate = useNavigate();

  const handleClick = () => {
    if (onClick) {
      // Load More mode (Search page)
      onClick();
    } else if (availableFor) {
      // Navigation mode (Home page)
      navigate(`/search?availableFor=${availableFor}`);
    }
  };

  return (
    <div
      key={listing._id}
      className="relative bg-white shadow-md hover:shadow-lg transition-shadow overflow-hidden rounded-lg w-full h-full flex flex-col"
    >
      {/* Blurred content */}
      <Link
        to={`/listing/${listing._id}`}
        className="flex flex-col flex-1 filter blur-sm pointer-events-none select-none"
      >
        <div className="relative h-[220px] sm:h-[210px] w-full bg-gray-100 border-b border-blue-200 overflow-hidden">
          {imgLoading && (
            <div className="absolute inset-0 flex items-center justify-center">
              <Loader size="md" />
            </div>
          )}
          <img
            src={
              listing.images?.[0] ||
              "https://static.vecteezy.com/system/resources/previews/040/213/621/non_2x/cozy-family-home-outside-black-and-white-2d-line-cartoon-object-dwelling-house-housing-estate-living-building-isolated-outline-item-property-exterior-monochromatic-flat-spot-illustration-vector.jpg"
            }
            alt="listing cover"
            onLoad={() => setImgLoading(false)}
            onError={() => setImgLoading(false)}
            className={`h-full w-full object-cover transition-opacity duration-300 ${
              imgLoading ? "opacity-0" : "opacity-100"
            }`}
          />
        </div>
        <div className="p-3 sm:p-4 flex flex-col gap-2 w-full flex-1">
          <p className="truncate text-lg font-semibold text-slate-700 capitalize">
            {listing.title}
          </p>
          <div className="flex items-center gap-1">
            <MdLocationOn className="h-4 w-4 text-green-700 shrink-0" />
            <p className="text-sm text-gray-600 truncate w-full capitalize">
              {listing.location}
            </p>
          </div>
          <p className="text-sm text-gray-600 line-clamp-2">
            {listing.description || "No description available"}
          </p>

          {(() => {
            const availableAmenities =
              listing.commonFeatures?.filter(
                (feature) => amenitiesMap[feature]
              ) || [];

            const hasTwoAmenities = availableAmenities.length >= 2;

            return (
              <div className="mt-2 text-slate-700 flex flex-wrap gap-2 items-center">
                {/* CASE 1: If amenities >= 2 → show first two */}
                {hasTwoAmenities && (
                  <>
                    {availableAmenities.slice(0, 2).map((feature, idx) => {
                      const { icon, label } = amenitiesMap[feature];
                      return (
                        <div
                          key={idx}
                          className="flex items-center gap-1 bg-blue-200 text-black px-2.5 py-1 font-medium rounded-full text-xs sm:text-sm"
                        >
                          {icon} {label}
                        </div>
                      );
                    })}
                  </>
                )}

                {/* CASE 2: If amenities < 2 → show bedrooms & bathrooms */}
                {!hasTwoAmenities && (
                  <div className="flex flex-wrap gap-2">
                    {listing.bedrooms > 0 && (
                      <span className="flex items-center gap-1.5 bg-blue-200 text-black px-2.5 py-1 font-medium rounded-full text-xs sm:text-sm">
                        <FaBed /> {listing.bedrooms} Beds
                      </span>
                    )}
                    {listing.bathrooms > 0 && (
                      <span className="flex items-center gap-1.5 bg-blue-200 text-black px-2.5 py-1 font-medium rounded-full text-xs sm:text-sm">
                        <FaShower /> {listing.bathrooms} Baths
                      </span>
                    )}
                  </div>
                )}

                {/* MORE BUTTON — always visible */}
                <div className="flex items-center gap-1 bg-blue-200 text-black px-2.5 py-1 font-medium rounded-full text-xs sm:text-sm">
                  <CgMoreO /> More
                </div>
              </div>
            );
          })()}
          <p className="text-slate-500 mt-auto pt-2 font-semibold">
            ₹{listing.price?.toLocaleString("en-US")}{" "}
            {listing.availableFor === "rent" ? "/month" : ""}
          </p>
        </div>
      </Link>

      {/* Overlay button */}
      <button
        onClick={handleClick}
        className="absolute inset-0 flex items-center justify-center bg-black/60 hover:bg-black/65 transition cursor-pointer"
      >
        <div className="relative flex items-center justify-center w-28 h-28 sm:w-32 sm:h-32 rounded-full shadow-lg">
          <FaArrowRotateRight className="text-8xl sm:text-9xl text-slate-200" />
          <span className="absolute text-base sm:text-lg font-bold text-white italic mt-6 bg-red-500 px-2 py-[1px] rounded-lg whitespace-nowrap hover:cursor-pointer">
            {onClick ? "View more" : "Load More"}
          </span>
        </div>
      </button>
    </div>
  );
}

export default BlurListingCard;
