import { useEffect, useState } from "react";
import api from "../services/api.js"; // ✅ axios instance
import { Link } from "react-router-dom";
import ListingCard from "../components/ListingCard"; // ✅ import the card component

function MyListings() {
  const [myListings, setMyListings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchListings = async () => {
      try {
        const res = await api.get("/listing/get-my-listings");
        if (res.data.success) {
          const myListings = res.data.listings;

          setMyListings(myListings);
        }
      } catch (error) {
        console.error("Error fetching listings:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchListings();
  }, []);

  if (loading) {
    return <p className="text-center mt-10">Loading your listings...</p>;
  }

  return (
    <div className="min-h-screen flex flex-col items-center">
      <div className="flex flex-col gap-6 p-10 max-w-6xl w-full">
        <h1 className="text-4xl font-bold text-center text-slate-700 -mb-4 sm:text-4xl">
          My Listings
        </h1>
      </div>

      <div className="max-w-6xl w-full flex flex-col gap-8 my-10">
        {myListings && myListings.length === 0 ? (
          <p className="text-gray-500 text-center flex flex-col mb-4">
            You do not have any listings yet.{" "}
            <Link
              to="/create-listing"
              className="text-blue-600 hover:underline"
            >
              Create one now!
            </Link>
          </p>
        ) : (
          <div className="flex flex-wrap gap-8 ml-10">
            {myListings.map((listing) => (
              <ListingCard listing={listing} key={listing._id} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default MyListings;
