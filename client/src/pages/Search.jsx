import { useCallback, useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import ListingCard from "../components/ListingCard";
import PriceSlider from "../components/PriceSlider";
import Fuse from "fuse.js";
import { useLocation, useNavigate } from "react-router-dom";
import BlurListingCard from "../components/BlurListingCard";
import Loader from "../components/Loader";

const DEFAULT_PRICE_RANGE = [0, 100000000];
const AMENITY_KEYS = ["parking", "liftAvailable", "gym", "swimmingPool"];
const INITIAL_FILTERS = {
  location: "",
  availableFor: "all",
  furnished: "any",
  bedrooms: "any",
  bathrooms: "any",
  floorNo: "any",
  agreementPeriod: "any",
  lockinPeriod: "no_lockin",
  propertyType: "any",
  propertyFacing: "any",
  parking: false,
  liftAvailable: false,
  gym: false,
  swimmingPool: false,
  sort_order: "createdAt_desc",
};

const applyListingFilters = (allListings, filters, priceRange) => {
  let filtered = [...allListings];

  // LOCATION FILTER
  if (filters.location?.trim()) {
    const fuse = new Fuse(filtered, {
      keys: ["location"],
      threshold: 0.5,
    });
    filtered = fuse.search(filters.location.trim()).map((r) => r.item);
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
  const [minPrice, maxPrice] = priceRange;
  if (
    minPrice !== DEFAULT_PRICE_RANGE[0] ||
    maxPrice !== DEFAULT_PRICE_RANGE[1]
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
      if (filters.lockinPeriod === "6_months_plus") return p.lockinPeriod > 6;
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
  const selectedAmenities = AMENITY_KEYS.filter((key) => Boolean(filters[key]));
  if (selectedAmenities.length > 0) {
    filtered = filtered.filter((p) =>
      selectedAmenities.every((amenity) => p.commonFeatures?.includes(amenity))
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
    filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  return filtered;
};

function Search() {
  const location = useLocation();
  const navigate = useNavigate();
  const queryParams = new URLSearchParams(location.search);
  const availableForParam = queryParams.get("availableFor");

  const [properties, setProperties] = useState([]);
  const [showFilters, setShowFilters] = useState(false);
  const [filtering, setFiltering] = useState(false);
  const [priceRange, setPriceRange] = useState([...DEFAULT_PRICE_RANGE]);
  const [priceError, setPriceError] = useState("");
  const [priceResetKey, setPriceResetKey] = useState(0);
  const [filters, setFilters] = useState({
    ...INITIAL_FILTERS,
    availableFor: availableForParam || "all",
  });
  const increment = 9;
  const [visibleCount, setVisibleCount] = useState(increment);
  const hasInteractedRef = useRef(false);

  // Get listings from Redux
  const {
    data: allListings,
    loading,
    error: fetchError,
  } = useSelector((state) => state.listings);

  const hasMore = visibleCount < properties.length;

  // Sync URL availableFor changes into filters
  useEffect(() => {
    const nextAvailableFor = availableForParam || "all";
    setFilters((prev) =>
      prev.availableFor === nextAvailableFor
        ? prev
        : { ...prev, availableFor: nextAvailableFor }
    );
  }, [availableForParam]);

  // Live filter whenever parameters, price range, or listings change
  useEffect(() => {
    if (loading) return;
    if (priceError) {
      setFiltering(false);
      return;
    }

    if (!hasInteractedRef.current) {
      setProperties(applyListingFilters(allListings, filters, priceRange));
      setVisibleCount(increment);
      return;
    }

    setFiltering(true);
    const timer = setTimeout(() => {
      setProperties(applyListingFilters(allListings, filters, priceRange));
      setVisibleCount(increment);
      setFiltering(false);
    }, 250);

    return () => clearTimeout(timer);
  }, [allListings, loading, filters, priceRange, priceError]);

  const handleFilterChange = (e) => {
    const { name, type, checked, value } = e.target;
    const nextVal = type === "checkbox" ? checked : value;
    hasInteractedRef.current = true;

    setFilters((prev) => ({
      ...prev,
      [name]: nextVal,
    }));

    if (name === "availableFor") {
      navigate(`/search?availableFor=${nextVal || "all"}`, {
        replace: true,
      });
    }
  };

  const handlePriceChange = useCallback((min, max, error = "") => {
    setPriceError(error);
    setPriceRange((prev) => {
      if (prev[0] === min && prev[1] === max) return prev;
      hasInteractedRef.current = true;
      return [min, max];
    });
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (priceError) return;

    setProperties(applyListingFilters(allListings, filters, priceRange));
    setVisibleCount(increment);
    setFiltering(false);
    setShowFilters(false);
  };

  const handleResetFilters = () => {
    hasInteractedRef.current = true;
    setFilters({ ...INITIAL_FILTERS });
    setPriceRange([...DEFAULT_PRICE_RANGE]);
    setPriceError("");
    setPriceResetKey((prev) => prev + 1);
    setShowFilters(false);
    navigate("/search", { replace: true });
  };

  const handleLoadMore = () => {
    setVisibleCount((prev) => prev + increment);
  };

  if (loading) {
    return <Loader fullPage label="Loading properties..." />;
  }

  if (fetchError) {
    return (
      <div className="text-center mt-10">
        <p className="text-red-500 text-xl">{fetchError}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col md:flex-row flex-1 md:min-h-0 md:overflow-hidden">
      {/* Mobile Filter Toggle */}
      <div className="md:hidden px-4 pt-4">
        <button
          type="button"
          onClick={() => setShowFilters((prev) => !prev)}
          className="w-full bg-slate-700 text-white font-semibold py-2.5 px-4 rounded-lg uppercase tracking-wide text-sm"
        >
          {showFilters ? "Hide Filters" : "Show Filters"}
        </button>
      </div>

      {/* Sidebar */}
      <div
        className={`${
          showFilters ? "block" : "hidden"
        } md:block p-4 sm:p-6 pb-8 border-b md:border-b-0 border-slate-400 md:border-r-2 md:w-80 lg:w-96 shrink-0 md:h-full md:overflow-y-auto`}
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-5 sm:gap-6">
          {/* Location */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <label className="font-semibold shrink-0">Location:</label>
            <input
              type="text"
              name="location"
              value={filters.location}
              onChange={handleFilterChange}
              placeholder="Enter location"
              className="border rounded-lg p-2 w-full min-w-0 bg-white"
            />
          </div>

          {/* Looking For */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <label className="font-semibold shrink-0">Looking For:</label>
            <select
              value={filters.availableFor}
              onChange={handleFilterChange}
              name="availableFor"
              className="border rounded-lg p-2 w-full min-w-0 bg-white"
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
          <div className="flex flex-col gap-2">
            <label className="font-semibold">Price Range:</label>
            <PriceSlider
              key={priceResetKey}
              min={0}
              max={100000000}
              step={100}
              onChange={({ min, max, error }) =>
                handlePriceChange(min, max, error)
              }
            />
          </div>

          {/* Furnishing Status */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <label className="font-semibold shrink-0">Furnishing Status:</label>
            <select
              value={filters.furnished}
              onChange={handleFilterChange}
              name="furnished"
              className="border rounded-lg p-2 w-full min-w-0 bg-white"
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
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <label className="font-semibold shrink-0">Bedrooms:</label>
            <select
              value={filters.bedrooms}
              onChange={handleFilterChange}
              name="bedrooms"
              className="border rounded-lg p-2 w-full min-w-0 bg-white"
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
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <label className="font-semibold shrink-0">Bathrooms:</label>
            <select
              value={filters.bathrooms}
              onChange={handleFilterChange}
              name="bathrooms"
              className="border rounded-lg p-2 w-full min-w-0 bg-white"
            >
              <option value="any">Any</option>
              <option value="1bathroom">1</option>
              <option value="2bathroom">2</option>
              <option value="3bathroom">3</option>
              <option value="3bathroomplus">3+</option>
            </select>
          </div>

          {/* Floor No */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <label className="font-semibold shrink-0">Floor No:</label>
            <select
              value={filters.floorNo}
              onChange={handleFilterChange}
              name="floorNo"
              className="border rounded-lg p-2 w-full min-w-0 bg-white"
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
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <label className="font-semibold shrink-0">Agreement Duration:</label>
            <select
              value={filters.agreementPeriod}
              onChange={handleFilterChange}
              name="agreementPeriod"
              className="border rounded-lg p-2 w-full min-w-0 bg-white"
            >
              <option value="any">Any</option>
              <option value="no_agreement">No agreement</option>
              <option value="11_months">11 months</option>
              <option value="11_months_plus">11+ months</option>
            </select>
          </div>

          {/* Lock-in Period */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <label className="font-semibold shrink-0">Lock-in Period:</label>
            <select
              value={filters.lockinPeriod}
              onChange={handleFilterChange}
              name="lockinPeriod"
              className="border rounded-lg p-2 w-full min-w-0 bg-white"
            >
              <option value="no_lockin">No Lock-in</option>
              <option value="3_months">3 months or less</option>
              <option value="6_months">6 months or less</option>
              <option value="6_months_plus">More than 6 months</option>
            </select>
          </div>

          {/* Property Type */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <label className="font-semibold shrink-0">Property Type:</label>
            <select
              value={filters.propertyType}
              onChange={handleFilterChange}
              name="propertyType"
              className="border rounded-lg p-2 w-full min-w-0 bg-white"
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
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <label className="font-semibold shrink-0">Property Facing:</label>
            <select
              value={filters.propertyFacing}
              onChange={handleFilterChange}
              name="propertyFacing"
              className="border rounded-lg p-2 w-full min-w-0 bg-white"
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
                <input
                  type="checkbox"
                  id="parking"
                  name="parking"
                  checked={filters.parking}
                  onChange={handleFilterChange}
                  className="w-4 h-4"
                />
                <label htmlFor="parking">Parking</label>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="liftAvailable"
                  name="liftAvailable"
                  checked={filters.liftAvailable}
                  onChange={handleFilterChange}
                  className="w-4 h-4"
                />
                <label htmlFor="liftAvailable">Lift</label>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="gym"
                  name="gym"
                  checked={filters.gym}
                  onChange={handleFilterChange}
                  className="w-4 h-4"
                />
                <label htmlFor="gym">Gym</label>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="swimmingPool"
                  name="swimmingPool"
                  checked={filters.swimmingPool}
                  onChange={handleFilterChange}
                  className="w-4 h-4"
                />
                <label htmlFor="swimmingPool">Swimming Pool</label>
              </div>
            </div>
          </div>

          {/* Sort */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <label className="font-semibold shrink-0">Sort:</label>
            <select
              value={filters.sort_order}
              onChange={handleFilterChange}
              name="sort_order"
              className="border rounded-lg p-2.5 w-full min-w-0 bg-white"
            >
              <option value="price_desc">Price high to low</option>
              <option value="price_asc">Price low to high</option>
              <option value="createdAt_desc">Latest</option>
              <option value="createdAt_asc">Oldest</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={Boolean(priceError)}
            className="bg-slate-700 text-white font-semibold tracking-wide hover:cursor-pointer p-3 rounded-lg uppercase hover:opacity-95 disabled:bg-slate-400 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            Apply Filters
          </button>

          <button
            type="button"
            onClick={handleResetFilters}
            className="border border-slate-700 bg-white text-slate-700 font-semibold tracking-wide hover:cursor-pointer p-3 rounded-lg uppercase hover:bg-slate-200 transition-colors"
          >
            Reset Filters
          </button>
        </form>
      </div>

      {/* Results */}
      <div className="flex-1 min-w-0 md:h-full md:overflow-y-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-10">
        <h1 className="text-2xl sm:text-3xl font-semibold text-slate-700 mb-6">
          Listing results:
        </h1>

        {filtering ? (
          <Loader fullPage label="Filtering properties..." />
        ) : properties.length === 0 ? (
          <p className="text-lg sm:text-xl text-slate-700 italic">
            No listing found!
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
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
        )}
      </div>
    </div>
  );
}

export default Search;
