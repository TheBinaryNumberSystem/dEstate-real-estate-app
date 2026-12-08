import { Link, useNavigate } from "react-router-dom";
import { MdLocationOn } from "react-icons/md";
import { FaArrowRotateRight } from "react-icons/fa6";
import { FaBed, FaParking, FaWifi } from "react-icons/fa";
import { MdSportsGymnastics } from "react-icons/md";
import { FaPersonSwimming } from "react-icons/fa6";
import { CgMoreO } from "react-icons/cg";
import { FaShower } from "react-icons/fa";

function BlurListingCard({ listing, availableFor, onClick }) {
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
      className="relative bg-white mb-8 shadow-md hover:shadow-lg transition-shadow overflow-hidden rounded-lg w-full sm:w-[330px] group"
    >
      {/* Blurred content */}
      <Link
        to={`/listing/${listing._id}`}
        className="block filter blur-sm group-hover:blur-none transition duration-300"
      >
        <img
          src={
            listing.images?.[0] ||
            "https://static.vecteezy.com/system/resources/previews/040/213/621/non_2x/cozy-family-home-outside-black-and-white-2d-line-cartoon-object-dwelling-house-housing-estate-living-building-isolated-outline-item-property-exterior-monochromatic-flat-spot-illustration-vector.jpg"
          }
          alt="listing cover"
          className="h-[320px] sm:h-[220px] w-full object-cover border-b border-blue-200"
        />
        <div className="p-3 flex flex-col gap-2 w-full">
          <p className="truncate text-lg font-semibold text-slate-700 capitalize">
            {listing.title}
          </p>
          <div className="flex items-center gap-1">
            <MdLocationOn className="h-4 w-4 text-green-700" />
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
              <div className="mt-2 text-slate-700 flex gap-4 justify-evenly">
                {/* CASE 1: If amenities >= 2 → show first two */}
                {hasTwoAmenities && (
                  <>
                    {availableAmenities.slice(0, 2).map((feature, idx) => {
                      const { icon, label } = amenitiesMap[feature];
                      return (
                        <div
                          key={idx}
                          className="flex items-center gap-1 bg-blue-200 text-black px-3 py-1 font-medium rounded-full text-sm"
                        >
                          {icon} {label}
                        </div>
                      );
                    })}
                  </>
                )}

                {/* CASE 2: If amenities < 2 → show bedrooms & bathrooms */}
                {!hasTwoAmenities && (
                  <div className="flex gap-3">
                    {listing.bedrooms > 0 && (
                      <span className="flex items-center gap-2 bg-blue-200 text-black px-3 py-1 font-medium rounded-full text-sm">
                        <FaBed /> {listing.bedrooms} Beds
                      </span>
                    )}
                    {listing.bathrooms > 0 && (
                      <span className="flex items-center gap-2 bg-blue-200 text-black px-3 py-1 font-medium rounded-full text-sm">
                        <FaShower /> {listing.bathrooms} Baths
                      </span>
                    )}
                  </div>
                )}

                {/* MORE BUTTON — always visible */}
                <div className="flex items-center gap-1 bg-blue-200 text-black px-3 py-1 font-medium rounded-full text-sm">
                  <CgMoreO /> More
                </div>
              </div>
            );
          })()}
          <p className="text-slate-500 mt-2 font-semibold">
            ₹{listing.price?.toLocaleString("en-US")}{" "}
            {listing.availableFor === "rent" ? "/month" : ""}
          </p>
        </div>
      </Link>

      {/* Overlay button */}
      <button
        onClick={handleClick}
        className="absolute inset-0 flex items-center justify-center bg-black/60 transition"
      >
        <div className="relative flex items-center justify-center w-32 h-32 rounded-full shadow-lg">
          <FaArrowRotateRight className="absolute text-[12rem] text-slate-200" />
          <span className="absolute text-lg font-bold text-white italic !mt-7 bg-red-500 px-2 py-[1px] rounded-lg whitespace-nowrap hover:cursor-pointer">
            {onClick ? "View more" : "Load More"}
          </span>
        </div>
      </button>
    </div>
  );
}

export default BlurListingCard;
