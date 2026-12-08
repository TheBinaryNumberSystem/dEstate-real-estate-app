import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import ListingCard from "../components/ListingCard";
import BlurListingCard from "../components/BlurListingCard";

function Home() {
  // Grab listings, loading, and error from Redux
  const {
    data: listings,
    loading,
    error,
  } = useSelector((state) => state.listings);

  // Split into rent & sale
  const rentListings = listings.filter((l) => l.availableFor === "rent");
  const saleListings = listings.filter((l) => l.availableFor === "sell");

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <p className="text-xl text-gray-600">Loading listings...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center mt-10">
        <p className="text-red-500 text-lg">{error}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen ml-18">
      {/* Top section */}
      <div className="flex flex-col gap-6 p-28 px-3 max-w-6xl mx-auto !pb-0">
        <h1 className="text-slate-700 font-bold text-3xl lg:text-6xl">
          Find your next <span className="text-slate-500 italic">perfect</span>
          <br />
          place with ease
        </h1>
        <div className="text-gray-600 text-xs sm:text-sm">
          dEstate is the best place to find your next perfect place to live.
          <br />
          We have a wide range of properties for you to choose from.
        </div>
        <Link
          to={"/search"}
          className="text-xs sm:text-sm text-blue-800 font-bold hover:underline"
        >
          Let's get started...
        </Link>
      </div>

      {/* Listings section: Rent */}
      <div className="max-w-6xl mx-auto p-3 flex flex-col gap-8 my-10">
        <h2 className="text-2xl font-semibold text-slate-600">
          Recent places for rent
        </h2>
        {rentListings.length === 0 ? (
          <p className="text-gray-500 text-center">
            No recent property available for rent
          </p>
        ) : (
          <div className="flex flex-wrap gap-6 -mt-3">
            {rentListings
              .slice() // make a copy so original state isn’t mutated
              .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
              .slice(0, 6)
              .map((listing, index) =>
                index === 5 && rentListings.length > 6 ? (
                  <BlurListingCard
                    listing={listing}
                    key={listing._id}
                    availableFor="rent"
                  />
                ) : (
                  <ListingCard listing={listing} key={listing._id} />
                )
              )}
          </div>
        )}
      </div>

      {/* Listings section: Sale */}
      <div className="max-w-6xl mx-auto p-3 flex flex-col gap-8 my-10">
        <h2 className="text-2xl font-semibold text-slate-600">
          Recent places for sale
        </h2>
        {saleListings.length === 0 ? (
          <p className="text-gray-500 text-center">
            No recent property available for sale
          </p>
        ) : (
          <div className="flex flex-wrap gap-6 -mt-3">
            {saleListings
              .slice(0, 6)
              .map((listing, index) =>
                index === 5 && saleListings.length > 6 ? (
                  <BlurListingCard
                    listing={listing}
                    key={listing._id}
                    availableFor="sell"
                  />
                ) : (
                  <ListingCard listing={listing} key={listing._id} />
                )
              )}
          </div>
        )}
      </div>
    </div>
  );
}

export default Home;
