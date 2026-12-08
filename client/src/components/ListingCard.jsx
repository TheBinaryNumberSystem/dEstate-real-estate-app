import { useState } from "react";
import { Link } from "react-router-dom";
import { FaBed, FaParking, FaWifi } from "react-icons/fa";
import { FaLocationDot } from "react-icons/fa6";
import { CgMoreO } from "react-icons/cg";
import { FaShower } from "react-icons/fa";
import { FaDumbbell } from "react-icons/fa";
import { FaPersonSwimming } from "react-icons/fa6";
import Loader from "./Loader";

export default function ListingCard({ listing }) {
  const [imgLoading, setImgLoading] = useState(true);
  const amenitiesMap = {
    parking: {
      icon: <FaParking />,
      label: "Parking",
    },
    internet: {
      icon: <FaWifi />,
      label: "Internet",
    },
    gym: {
      icon: <FaDumbbell />,
      label: "Gym",
    },
    swimmingPool: {
      icon: <FaPersonSwimming />,
      label: "Pool",
    },
  };

  return (
    <div className="bg-white shadow-md hover:shadow-lg transition-shadow overflow-hidden rounded-lg w-full h-full flex flex-col">
      <Link to={`/listing/${listing._id}`} className="flex flex-col flex-1">
        {/* cover image */}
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
            className={`h-full w-full object-cover hover:scale-105 transition-all duration-300 ${
              imgLoading ? "opacity-0" : "opacity-100"
            }`}
          />
        </div>

        {/* details */}
        <div className="p-3 sm:p-4 flex flex-col gap-2 w-full flex-1">
          <p className="truncate text-lg font-semibold capitalize text-slate-700">
            {listing.title}
          </p>

          <div className="flex items-center gap-1">
            <FaLocationDot className="h-3 w-3 text-green-600 shrink-0" />
            <p className="text-sm text-gray-600 font-semibold capitalize truncate w-full">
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

          <p className="text-lg font-semibold text-green-600 mt-auto pt-2 italic">
            ₹{listing.price.toLocaleString("en-IN")}
            {listing.availableFor === "rent" ? "/month" : ""}
          </p>
        </div>
      </Link>
    </div>
  );
}
