import { Link } from "react-router-dom";
import { FaMapMarkerAlt } from "react-icons/fa";

const MyListings = ({ listings }) => {
  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-lg">
      {listings.length > 0 ? (
        <ul className="flex gap-4 overflow-x-auto pb-4">
          {listings.map((listing) => (
            <li
              key={listing._id}
              className="min-w-[200px] border border-gray-300 rounded-lg p-3 bg-white shadow-sm"
            >
              <div className="relative w-full">
                <img
                  src={
                    listing.images && listing.images.length > 0
                      ? listing.images[0]
                      : "https://static.vecteezy.com/system/resources/previews/040/213/621/non_2x/cozy-family-home-outside-black-and-white-2d-line-cartoon-object-dwelling-house-housing-estate-living-building-isolated-outline-item-property-exterior-monochromatic-flat-spot-illustration-vector.jpg"
                  }
                  alt={listing.title || "Listing Image"}
                  className="w-full h-32 object-cover mb-2 rounded"
                />

                <div className="absolute left-1/2 -translate-x-1/2 bottom-0 w-[114%] border-b-2 border-gray-200"></div>
              </div>
              <Link
                to={`/listing/${listing._id}`}
                className="truncate line-clamp-1 text-blue-500 font-semibold capitalize hover:underline"
              >
                {listing.title || "Untitled Listing"}
              </Link>

              <p className="text-gray-600 text-sm mt-1 line-clamp-2">
                {listing.description || "No description available."}
              </p>

              <p className="flex items-center gap-1 text-gray-700 text-sm mt-2 capitalize">
                <FaMapMarkerAlt className="text-red-500" />
                {listing.location || "Unknown"}
              </p>

              <p className="text-gray-800 font-bold mt-1 italic">
                ₹{listing.price.toLocaleString()}
                {listing.availableFor === "rent" ? "/month" : ""}
              </p>
            </li>
          ))}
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
