import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import Fuse from "fuse.js";
import ListingCard from "../components/ListingCard";
import Loader from "../components/Loader";

function SearchPage() {
  const {
    data: allProperties = [],
    loading,
    error,
  } = useSelector((state) => state.listings);

  const [properties, setProperties] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);

  const itemsPerPage = 12;

  // Get query from URL
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const query = params.get("query") || "";

  // Fuse.js instance for fuzzy search
  const fuse = useMemo(
    () =>
      new Fuse(allProperties, {
        keys: ["location", "title", "description"],
        threshold: 0.4,
      }),
    [allProperties]
  );

  // Sort by latest first
  const sortByLatest = (listings) => {
    return [...listings].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );
  };

  // Filter properties based on query
  useEffect(() => {
    if (!allProperties || allProperties.length === 0) return;

    let filtered;

    if (query.trim() === "") {
      filtered = sortByLatest(allProperties);
    } else {
      const results = fuse.search(query).map((r) => r.item);
      filtered = sortByLatest(results);
    }

    setProperties(filtered);
    setCurrentPage(1); // Reset to page 1 on new search
  }, [query, fuse, allProperties]);

  // Calculate pagination
  const totalPages = Math.ceil(properties.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentProperties = properties.slice(startIndex, endIndex);

  // Generate page numbers to display
  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 7; // Show max 7 page numbers

    if (totalPages <= maxVisible) {
      // Show all pages if total is less than max
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Always show first page
      pages.push(1);

      if (currentPage > 3) {
        pages.push("...");
      }

      // Show pages around current page
      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);

      for (let i = start; i <= end; i++) {
        pages.push(i);
      }

      if (currentPage < totalPages - 2) {
        pages.push("...");
      }

      // Always show last page
      pages.push(totalPages);
    }

    return pages;
  };

  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  if (loading) {
    return <Loader fullPage label="Loading properties..." />;
  }

  if (error) {
    return (
      <div className="text-center mt-10">
        <p className="text-red-500 text-xl">{error}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col px-4 sm:px-6 lg:px-8 py-6 pb-10">
      <div className="max-w-6xl mx-auto w-full">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-semibold text-slate-700 break-words">
            {query ? `Search results for "${query}"` : "All Listings"}
          </h1>
          <p className="text-gray-600 mt-2 text-sm sm:text-base">
            {properties.length}{" "}
            {properties.length === 1 ? "property" : "properties"} found
            {properties.length > 0 && (
              <span className="ml-2">
                (Page {currentPage} of {totalPages})
              </span>
            )}
          </p>
        </div>

        {/* No results */}
        {properties.length === 0 && (
          <div className="text-center mt-10">
            <p className="text-lg sm:text-xl text-slate-700 italic">
              No listings found matching your search.
            </p>
          </div>
        )}

        {/* Listing cards */}
        {currentProperties.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {currentProperties.map((listing) => (
              <ListingCard listing={listing} key={listing._id} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex flex-wrap justify-center items-center gap-2 mt-8">
            {/* Previous button */}
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className={`px-3 py-1.5 sm:px-4 sm:py-2 text-sm sm:text-base rounded-lg font-medium transition-colors ${
                currentPage === 1
                  ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                  : "bg-slate-700 text-white hover:bg-slate-800"
              }`}
            >
              Previous
            </button>

            {/* Page numbers */}
            {getPageNumbers().map((page, index) =>
              page === "..." ? (
                <span
                  key={`ellipsis-${index}`}
                  className="px-2 sm:px-3 py-1.5 sm:py-2 text-gray-500"
                >
                  ...
                </span>
              ) : (
                <button
                  key={page}
                  onClick={() => handlePageChange(page)}
                  className={`px-3 py-1.5 sm:px-4 sm:py-2 text-sm sm:text-base rounded-lg font-medium transition-colors ${
                    currentPage === page
                      ? "bg-slate-700 text-white"
                      : "bg-gray-200 text-slate-700 hover:bg-gray-300"
                  }`}
                >
                  {page}
                </button>
              )
            )}

            {/* Next button */}
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className={`px-3 py-1.5 sm:px-4 sm:py-2 text-sm sm:text-base rounded-lg font-medium transition-colors ${
                currentPage === totalPages
                  ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                  : "bg-slate-700 text-white hover:bg-slate-800"
              }`}
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default SearchPage;
