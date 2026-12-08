import { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import ListingCard from "../components/ListingCard";
import PriceSlider from "../components/PriceSlider";
import Fuse from "fuse.js";
import { useLocation, useNavigate } from "react-router-dom";
import BlurListingCard from "../components/BlurListingCard";

function Search() {
  const [properties, setProperties] = useState([]);
  const defaultPriceRange = [2000, 100000000];
  const priceRangeRef = useRef([...defaultPriceRange]);
  const location = useLocation();
  const increment = 9;
  const [visibleCount, setVisibleCount] = useState(increment);
  const navigate = useNavigate();

  // Get listings from Redux
  const {
    data: allListings,
    loading,
    error: fetchError,
  } = useSelector((state) => state.listings);

  const hasMore = visibleCount < properties.length;

  // Parse the query parameters
  const queryParams = new URLSearchParams(location.search);
  const availableFor = queryParams.get("availableFor");

  useEffect(() => {
    if (!loading && allListings.length > 0) {
      // Sort latest first (descending by createdAt)
      let sortedData = [...allListings].sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
      );

      // Apply availableFor filter from URL if present
      if (availableFor && availableFor !== "all") {
        sortedData = sortedData.filter(
          (p) =>
            p.availableFor.trim().toLowerCase() ===
            availableFor.trim().toLowerCase()
        );
      }

      setProperties(sortedData);
    }
  }, [allListings, loading, availableFor]);

  const handlePriceChange = (min, max) => {
    priceRangeRef.current = [min, max];
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const formData = new FormData(e.target);
      const filters = Object.fromEntries(formData.entries());

      navigate(`/search?availableFor=${filters.availableFor || "all"}`, {
        replace: true,
      });

      let filtered = [...allListings];

      // LOCATION FILTER
      if (filters.location?.trim()) {
        const fuse = new Fuse(filtered, {
          keys: ["location"],
          threshold: 0.5,
        });
        const results = fuse.search(filters.location.trim());
        filtered = results.map((r) => r.item);
      }

      // AVAILABLE FOR FILTER
      if (filters.availableFor && filters.availableFor !== "all") {
        filtered = filtered.filter(
          (p) =>
            p.availableFor.trim().toLowerCase() ===
            filters.availableFor.trim().toLowerCase()
        );
      }

      // PRICE RANGE FILTER
      const [minPrice, maxPrice] = priceRangeRef.current;
      if (
        minPrice !== defaultPriceRange[0] ||
        maxPrice !== defaultPriceRange[1]
      ) {
        filtered = filtered.filter(
          (p) => p.price >= minPrice && p.price <= maxPrice
        );
      }

      // FURNISHED FILTER
      if (filters.furnished && filters.furnished !== "any") {
        filtered = filtered.filter(
          (p) =>
            p.furnished.trim().toLowerCase() ===
            filters.furnished.trim().toLowerCase()
        );
      }

      // BEDROOMS FILTER
      if (filters.bedrooms && filters.bedrooms !== "any") {
        const bedroomMap = {
          "1bhk": 1,
          "2bhk": 2,
          "3bhk": 3,
          "4bhk": 4,
          "5bhkandabove": 5,
        };
        const bedroomValue = bedroomMap[filters.bedrooms];

        filtered = filtered.filter((p) =>
          filters.bedrooms === "5bhkandabove"
            ? p.bedrooms >= bedroomValue
            : p.bedrooms === bedroomValue
        );
      }

      // BATHROOMS FILTER
      if (filters.bathrooms && filters.bathrooms !== "any") {
        const bathroomMap = {
          "1bathroom": 1,
          "2bathroom": 2,
          "3bathroom": 3,
          "3bathroomplus": 3,
        };
        const bathroomValue = bathroomMap[filters.bathrooms];

        filtered = filtered.filter((p) =>
          filters.bathrooms === "3bathroomplus"
            ? p.bathrooms > bathroomValue
            : p.bathrooms === bathroomValue
        );
      }

      // FLOOR NUMBER FILTER
      if (filters.floorNo && filters.floorNo !== "any") {
        const floorMap = {
          groundfloor: 0,
          "1st_floor": 1,
          "2nd_floor": 2,
          "3rd_floor": 3,
          "4th_floor": 4,
          "5th_floor": 5,
        };

        filtered = filtered.filter((p) => {
          if (filters.floorNo === "above_5th") return p.floorNo > 5;
          return p.floorNo === floorMap[filters.floorNo];
        });
      }

      // AGREEMENT PERIOD FILTER
      if (filters.agreementPeriod && filters.agreementPeriod !== "any") {
        const agreementMap = {
          no_agreement: 0,
          "11_months": 11,
        };

        filtered = filtered.filter((p) => {
          if (filters.agreementPeriod === "11_months_plus")
            return p.agreementPeriod > 11;
          return p.agreementPeriod === agreementMap[filters.agreementPeriod];
        });
      }

      // LOCKIN PERIOD FILTER
      if (filters.lockinPeriod && filters.lockinPeriod !== "no_lockin") {
        filtered = filtered.filter((p) => {
          if (filters.lockinPeriod === "3_months") return p.lockinPeriod <= 3;
          if (filters.lockinPeriod === "6_months") return p.lockinPeriod <= 6;
          if (filters.lockinPeriod === "6_months_plus")
            return p.lockinPeriod > 6;
          return true;
        });
      }

      // PROPERTY TYPE FILTER
      if (filters.propertyType && filters.propertyType !== "any") {
        filtered = filtered.filter(
          (p) =>
            (p.propertyType || "").trim().toLowerCase() ===
            filters.propertyType.trim().toLowerCase()
        );
      }

      // PROPERTY FACING FILTER
      if (filters.propertyFacing && filters.propertyFacing !== "any") {
        filtered = filtered.filter(
          (p) =>
            (p.propertyFacing || "").trim().toLowerCase() ===
            filters.propertyFacing.trim().toLowerCase()
        );
      }

      // AMENITIES FILTER
      const selectedAmenities = Object.keys(filters).filter(
        (key) => filters[key] === "on"
      );

      if (selectedAmenities.length > 0) {
        filtered = filtered.filter((p) =>
          selectedAmenities.every((amenity) =>
            p.commonFeatures?.includes(amenity)
          )
        );
      }

      // SORTING
      const sortMap = {
        createdAt_desc: (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
        createdAt_asc: (a, b) => new Date(a.createdAt) - new Date(b.createdAt),
        price_desc: (a, b) => b.price - a.price,
        price_asc: (a, b) => a.price - b.price,
      };

      const sortFn = sortMap[filters.sort_order];
      if (sortFn) {
        filtered.sort(sortFn);
      } else {
        // Default sort: latest first
        filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      }

      setProperties(filtered);
      setVisibleCount(increment); // Reset visible count on new search
    } catch (error) {
      console.error("Error filtering properties:", error);
    }
  };

  const handleLoadMore = () => {
    setVisibleCount((prev) => prev + increment);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <p className="text-2xl text-gray-600">Loading properties...</p>
      </div>
    );
  }

  if (fetchError) {
    return (
      <div className="text-center mt-10">
        <p className="text-red-500 text-xl">{fetchError}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col ml-2 pb-8 md:flex-row">
      {/* Sidebar */}
      <div className="p-7 border-r border-slate-400 md:border-r-2 md:min-h-screen md:w-90">
        <form onSubmit={handleSubmit} className="flex flex-col gap-8">
          {/* Location */}
          <div className="flex gap-2 flex-wrap items-center">
            <label className="font-semibold">Location:</label>
            <input
              type="text"
              name="location"
              placeholder="Enter location"
              className="border rounded-lg p-2"
            />
          </div>

          {/* Looking For */}
          <div className="flex gap-2 flex-wrap items-center">
            <label className="font-semibold">Looking For:</label>
            <select
              defaultValue={availableFor || "all"}
              name="availableFor"
              className="border rounded-lg p-2"
            >
              <option value="" disabled>
                --Select--
              </option>
              <option value="all">All</option>
              <option value="rent">Rent</option>
              <option value="sell">Buy</option>
            </select>
          </div>

          {/* Price Range */}
          <div className="flex gap-2 flex-wrap items-center">
            <label className="font-semibold">Price Range:</label>
            <PriceSlider
              min={2000}
              max={100000000}
              step={100}
              onChange={({ min, max }) => handlePriceChange(min, max)}
            />
          </div>

          {/* Furnishing Status */}
          <div className="flex gap-2 flex-wrap items-center">
            <label className="font-semibold">Furnishing Status:</label>
            <select
              defaultValue={"any"}
              name="furnished"
              className="border rounded-lg p-2"
            >
              <option value="" disabled>
                --Select--
              </option>
              <option value="any">Any</option>
              <option value="unfurnished">Unfurnished</option>
              <option value="semi-furnished">Semi-Furnished</option>
              <option value="fully-furnished">Fully-Furnished</option>
            </select>
          </div>

          {/* Bedrooms */}
          <div className="flex gap-2 flex-wrap items-center">
            <label className="font-semibold">Bedrooms:</label>
            <select
              defaultValue={"any"}
              name="bedrooms"
              className="border rounded-lg p-2"
            >
              <option value="any">Any</option>
              <option value="1bhk">1 BHK</option>
              <option value="2bhk">2 BHK</option>
              <option value="3bhk">3 BHK</option>
              <option value="4bhk">4 BHK</option>
              <option value="5bhkandabove">5 BHK & Above</option>
            </select>
          </div>

          {/* Bathrooms */}
          <div className="flex gap-2 flex-wrap items-center">
            <label className="font-semibold">Bathrooms:</label>
            <select
              defaultValue={"any"}
              name="bathrooms"
              className="border rounded-lg p-2"
            >
              <option value="any">Any</option>
              <option value="1bathroom">1</option>
              <option value="2bathroom">2</option>
              <option value="3bathroom">3</option>
              <option value="3bathroomplus">3+</option>
            </select>
          </div>

          {/* Floor No */}
          <div className="flex gap-2 flex-wrap items-center">
            <label className="font-semibold">Floor No:</label>
            <select
              defaultValue={"any"}
              name="floorNo"
              className="border rounded-lg p-2"
            >
              <option value="any">Any</option>
              <option value="groundfloor">Ground floor</option>
              <option value="1st_floor">First floor</option>
              <option value="2nd_floor">Second floor</option>
              <option value="3rd_floor">Third floor</option>
              <option value="4th_floor">Fourth floor</option>
              <option value="5th_floor">Fifth floor</option>
              <option value="above_5th">Above 5th floor</option>
            </select>
          </div>

          {/* Agreement Duration */}
          <div className="flex gap-2 flex-wrap items-center">
            <label className="font-semibold">Agreement Duration:</label>
            <select
              defaultValue={"any"}
              name="agreementPeriod"
              className="border rounded-lg p-2"
            >
              <option value="any">Any</option>
              <option value="no_agreement">No agreement</option>
              <option value="11_months">11 months</option>
              <option value="11_months_plus">11+ months</option>
            </select>
          </div>

          {/* Lock-in Period */}
          <div className="flex gap-2 flex-wrap items-center">
            <label className="font-semibold">Lock-in Period:</label>
            <select
              defaultValue={"no_lockin"}
              name="lockinPeriod"
              className="border rounded-lg p-2"
            >
              <option value="no_lockin">No Lock-in</option>
              <option value="3_months">3 months or less</option>
              <option value="6_months">6 months or less</option>
              <option value="6_months_plus">More than 6 months</option>
            </select>
          </div>

          {/* Property Type */}
          <div className="flex gap-2 flex-wrap items-center">
            <label className="font-semibold">Property Type:</label>
            <select
              defaultValue={"any"}
              name="propertyType"
              className="border rounded-lg p-2"
            >
              <option value="any">Any</option>
              <option value="flat">Flat</option>
              <option value="house">House</option>
              <option value="studio">Studio Apartment</option>
              <option value="villa">Villa</option>
              <option value="penthouse">Penthouse</option>
              <option value="farmhouse">Farmhouse</option>
              <option value="other">Other</option>
            </select>
          </div>

          {/* Property Facing */}
          <div className="flex gap-2 flex-wrap items-center">
            <label className="font-semibold">Property Facing:</label>
            <select
              defaultValue={"any"}
              name="propertyFacing"
              className="border rounded-lg p-2"
            >
              <option value="any">Any</option>
              <option value="north">North</option>
              <option value="south">South</option>
              <option value="east">East</option>
              <option value="west">West</option>
              <option value="northeast">Northeast</option>
              <option value="northwest">Northwest</option>
              <option value="southeast">Southeast</option>
              <option value="southwest">Southwest</option>
            </select>
          </div>

          {/* Amenities */}
          <div className="flex flex-col gap-2">
            <label className="font-semibold">Amenities:</label>
            <div className="flex flex-wrap gap-4">
              <div className="flex items-center gap-2">
                <input type="checkbox" name="parking" className="w-4 h-4" />
                <label htmlFor="parking">Parking</label>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="liftAvailable"
                  className="w-4 h-4"
                />
                <label htmlFor="liftAvailable">Lift</label>
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" name="gym" className="w-4 h-4" />
                <label htmlFor="gym">Gym</label>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="swimmingPool"
                  className="w-4 h-4"
                />
                <label htmlFor="swimmingPool">Swimming Pool</label>
              </div>
            </div>
          </div>

          {/* Sort */}
          <div className="flex items-center gap-2">
            <label className="font-semibold">Sort:</label>
            <select
              defaultValue={"createdAt_desc"}
              name="sort_order"
              className="border rounded-lg p-3"
            >
              <option value="price_desc">Price high to low</option>
              <option value="price_asc">Price low to high</option>
              <option value="createdAt_desc">Latest</option>
              <option value="createdAt_asc">Oldest</option>
            </select>
          </div>

          <button className="bg-slate-700 text-white font-semibold tracking-wide hover:cursor-pointer p-3 rounded-lg uppercase hover:opacity-95">
            Apply Filters
          </button>
        </form>
      </div>

      {/* Results */}
      <div className="flex-1 ml-5">
        <h1 className="text-3xl font-semibold p-3 text-slate-700 mt-5 ml-4">
          Listing results:
        </h1>

        <div className="p-7 flex flex-wrap gap-4">
          {properties.length === 0 && (
            <p className="text-xl text-slate-700 italic">No listing found!</p>
          )}

          {properties.slice(0, visibleCount).map((listing, index) => {
            if (index === visibleCount - 1 && hasMore) {
              return (
                <BlurListingCard
                  listing={listing}
                  key={listing._id}
                  onClick={handleLoadMore}
                />
              );
            }
            return <ListingCard listing={listing} key={listing._id} />;
          })}
        </div>
      </div>
    </div>
  );
}

export default Search;
