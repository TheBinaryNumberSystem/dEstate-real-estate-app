import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import ListingCard from "../components/ListingCard";
import BlurListingCard from "../components/BlurListingCard";
import Loader from "../components/Loader";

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
    return <Loader fullPage label="Loading listings..." />;
  }

  if (error) {
    return (
      <div className="text-center mt-10">
        <p className="text-red-500 text-lg">{error}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen px-4 sm:px-6 lg:px-8">
      {/* Top section */}
      <div className="flex flex-col gap-5 py-12 sm:py-20 lg:py-28 max-w-6xl mx-auto !pb-4">
        <h1 className="text-slate-700 font-bold text-3xl sm:text-4xl lg:text-6xl leading-tight">
          Find your next <span className="text-slate-500 italic">perfect</span>
          <br />
          place with ease
        </h1>
        <div className="text-gray-600 text-sm sm:text-base max-w-xl">
          dEstate is the best place to find your next perfect place to live.
          <br className="hidden sm:inline" />{" "}
          We have a wide range of properties for you to choose from.
        </div>
        <Link
          to={"/search"}
          className="text-sm sm:text-base text-blue-800 font-bold hover:underline w-fit"
        >
          Let's get started...
        </Link>
      </div>

      {/* Listings section: Rent */}
      <div className="max-w-6xl mx-auto flex flex-col gap-6 my-8 sm:my-10">
        <h2 className="text-xl sm:text-2xl font-semibold text-slate-600">
          Recent places for rent
        </h2>
        {rentListings.length === 0 ? (
          <p className="text-gray-500 text-center">
            No recent property available for rent
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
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
      <div className="max-w-6xl mx-auto flex flex-col gap-6 my-8 sm:my-10 pb-8">
        <h2 className="text-xl sm:text-2xl font-semibold text-slate-600">
          Recent places for sale
        </h2>
        {saleListings.length === 0 ? (
          <p className="text-gray-500 text-center">
            No recent property available for sale
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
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
