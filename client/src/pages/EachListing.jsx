import { GiLift } from "react-icons/gi";
import { FaBed, FaShower } from "react-icons/fa";
import { FaHouseCircleCheck, FaLocationDot } from "react-icons/fa6";
import { useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { IoPerson } from "react-icons/io5";
import { useEffect, useState } from "react";
import API from "../services/api";
import { useNavigate } from "react-router-dom";
import { MdStickyNote2 } from "react-icons/md";
import { FaPhoneAlt } from "react-icons/fa";
import { MdEmail } from "react-icons/md";
import { SlNote } from "react-icons/sl";
import { IoTime } from "react-icons/io5";
import { FaTableTennis } from "react-icons/fa";
import { FaBuilding } from "react-icons/fa";
import { removeListing } from "../slices/listingsSlice";
import { useDispatch } from "react-redux";
import Modal from "../components/Modal";
import { FaParking, FaWifi, FaBolt, FaShieldAlt } from "react-icons/fa";
import { GiSoccerField } from "react-icons/gi";
import { MdGroups2 } from "react-icons/md";
import { MdFeaturedPlayList } from "react-icons/md";
import { RiMoneyRupeeCircleFill } from "react-icons/ri";
import { GiTakeMyMoney } from "react-icons/gi";
import { FaSwimmingPool } from "react-icons/fa";
import { FaDumbbell } from "react-icons/fa";
import { GiTempleGate } from "react-icons/gi";
import { MdOutlineSportsCricket } from "react-icons/md";

function EachListing() {
  const { id } = useParams();
  const [currentIndex, setCurrentIndex] = useState(0);
  const navigate = useNavigate();
  const currentUser = useSelector((state) => state.user.currentUser);
  const {
    data: listings,
    loading,
    error,
  } = useSelector((state) => state.listings);
  const dispatch = useDispatch();
  const [deleteError, setDeleteError] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [loadings, setLoadings] = useState(true);

  const reduxListing = listings.find((l) => l._id === id);
  const [singleLoading, setSingleLoading] = useState(!reduxListing);
  const [singleListing, setSingleListing] = useState(null);

  // Find the specific listing by ID from Redux first

  useEffect(() => {
    // Only fetch if not already in Redux
    if (reduxListing) {
      setSingleLoading(false);
      return;
    }

    const fetchListing = async () => {
      try {
        const res = await API.get(`/listing/get-listing/${id}`);
        setSingleListing(res.data?.data);
      } catch (error) {
        console.error("Error loading listing:", error);
        setSingleListing(null);
      } finally {
        setSingleLoading(false);
      }
    };

    fetchListing();
  }, [id, reduxListing]);

  // Prioritize Redux listing, then fall back to fetched listing
  const listing = reduxListing || singleListing;

  // Function to go to the previous image
  const handlePrev = () => {
    if (!listing.images || listing.images.length === 0) return;
    setLoadings(true);
    setCurrentIndex(
      (prevIndex) =>
        (prevIndex - 1 + listing.images.length) % listing.images.length
    );
  };

  // Function to go to the next image
  const handleNext = () => {
    if (!listing.images || listing.images.length === 0) return;
    setLoadings(true);
    setCurrentIndex((prevIndex) => (prevIndex + 1) % listing.images.length);
  };

  const confirmDelete = async () => {
    try {
      const res = await API.delete(`/listing/delete-listing/${listing._id}`);
      if (res.data.success) {
        dispatch(removeListing(listing._id));
        navigate("/"); // redirect home
      }
    } catch (err) {
      console.error(err);
      setDeleteError(err.response?.data?.message || "Error deleting listing");
    } finally {
      setShowDeleteModal(false); // close modal
    }
  };

  const isOwner = currentUser?.id === listing?.user?._id;
  console.log(isOwner ? "You are the owner" : "You are not the owner");

  const featureIcons = {
    parking: {
      icon: <FaParking />,
      label: "Parking",
    },
    powerBackup: {
      icon: <FaBolt />,
      label: "Power Backup",
    },
    liftAvailable: {
      icon: <GiLift />,
      label: "Lift Available",
    },
    outdoorSportsArea: {
      icon: <GiSoccerField />,
      label: "Outdoor Sports Area",
    },
    communityHall: {
      icon: <MdGroups2 />,
      label: "Community Hall",
    },
    security: {
      icon: <FaShieldAlt />,
      label: "24/7 Security",
    },
    internet: {
      icon: <FaWifi />,
      label: "Internet",
    },
    swimmingPool: {
      icon: <FaSwimmingPool />,
      label: "Swimming Pool",
    },
    gym: {
      icon: <FaDumbbell />,
      label: "Gym",
    },
    indoorGamesArea: {
      icon: <FaTableTennis />,
      label: "Indoor Games Area",
    },
    roofTopAccess: {
      icon: <FaBuilding />,
      label: "Roof Top Access",
    },
    childrenPlayArea: {
      icon: <MdOutlineSportsCricket />,
      label: "Children Play Area",
    },
    gatedSociety: {
      icon: <GiTempleGate />,
      label: "Gated Society",
    },
  };

  // 1. Show loading while fetching single listing
  if (singleLoading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <p className="text-xl text-gray-600">Loading listing...</p>
      </div>
    );
  }

  // 2. Global listing error (optional)
  if (error) {
    return (
      <div className="text-center mt-10">
        <p className="text-red-500 text-lg">{error}</p>
      </div>
    );
  }

  // 3. Listing not found ONLY after loading is complete
  if (!listing) {
    return (
      <div className="text-center mt-10">
        <p className="text-red-500 text-lg">Listing not found!</p>
      </div>
    );
  }

  const formattedCreated = new Date(listing.createdAt).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const formattedUpdated = new Date(listing.updatedAt).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="min-h-screen flex flex-col items-center p-10">
      <div className="flex flex-col items-start w-full max-w-6xl">
        <div className="relative w-full">
          {/* Image section */}
          <div className="relative w-full h-[400px] bg-black rounded-lg flex items-center justify-center overflow-hidden">
            {loadings && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-12 h-12 border-4 border-gray-400 border-t-white rounded-full animate-spin"></div>
              </div>
            )}

            <img
              key={currentIndex}
              src={
                listing.images?.[currentIndex] ||
                "https://static.vecteezy.com/system/resources/previews/040/213/621/non_2x/cozy-family-home-outside-black-and-white-2d-line-cartoon-object-dwelling-house-housing-estate-living-building-isolated-outline-item-property-exterior-monochromatic-flat-spot-illustration-vector.jpg"
              }
              alt={listing.title}
              onLoad={() => setLoadings(false)}
              className={`w-full h-[400px] object-contain rounded-lg transition-opacity duration-500 ${
                loading ? "opacity-0" : "opacity-100"
              }`}
            />
          </div>

          {/* Left Arrow */}
          {listing.images?.length > 1 && (
            <button
              onClick={handlePrev}
              className="absolute top-1/2 -left-4 -translate-y-1/2 bg-gray-400 hover:bg-white text-gray-800 rounded-full p-2 shadow w-10 h-10 flex items-center justify-center hover:cursor-pointer"
            >
              <span className="text-3xl font-semibold leading-none -mt-1 -ml-1">
                &lt;
              </span>
            </button>
          )}

          {/* Right Arrow */}
          {listing.images?.length > 1 && (
            <button
              onClick={handleNext}
              className="absolute top-1/2 -right-4 -translate-y-1/2 bg-gray-400 hover:bg-white text-gray-800 rounded-full p-2 shadow w-10 h-10 flex items-center justify-center hover:cursor-pointer"
            >
              <span className="text-3xl font-semibold leading-none -mt-1 -mr-1">
                &gt;
              </span>
            </button>
          )}
          {/* Dots Indicator */}
          <div className="absolute bottom-6 left-0 right-0 flex justify-center space-x-2">
            {listing.images?.map((_, index) => (
              <span
                key={index}
                onClick={() => {
                  setCurrentIndex(index);
                }}
                className={`w-3 h-3 rounded-full cursor-pointer transition-all duration-300 ${
                  currentIndex === index
                    ? "bg-white scale-125"
                    : "bg-gray-700 hover:bg-gray-400"
                }`}
              ></span>
            ))}
          </div>
        </div>
        <h1 className="text-3xl font-bold mb-4 mr-0 capitalize mt-2">
          {listing.title}
        </h1>
        <p className="flex items-center gap-2 text-gray-700 font-bold text-xl mb-4 capitalize">
          <FaLocationDot className="text-green-700" />
          {listing.location}
        </p>
        <p className="text-lg mb-4">
          {listing.description || (
            <span className="italic text-sm">No description available</span>
          )}
        </p>

        {/* Amenities Tags */}
        <div className="flex flex-wrap gap-4 my-4">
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
          {listing.propertySize > 0 && (
            <span className="flex items-center gap-2 bg-blue-200 text-black px-3 py-1 font-medium rounded-full text-sm">
              <FaHouseCircleCheck /> {listing.propertySize} Sq. Ft.
            </span>
          )}

          {listing.floorNo >= 0 && (
            <span className="flex items-center gap-2 bg-blue-200 text-black px-3 py-1 font-medium rounded-full text-sm">
              <GiLift />
              {listing.floorNo === 0
                ? "Ground Floor"
                : `${listing.floorNo}rd Floor`}
            </span>
          )}
          {listing.commonFeatures?.length > 0 &&
            listing.commonFeatures.map((feature, index) => {
              const data = featureIcons[feature];
              if (!data) return null; // Skip unknown features

              return (
                <span
                  key={index}
                  className="flex items-center gap-2 bg-blue-200 text-black px-3 py-1 font-medium rounded-full text-sm"
                >
                  {data.icon}
                  {data.label}
                </span>
              );
            })}
          {listing.agreementPeriod === 0 && (
            <span className="flex items-center gap-2 bg-blue-200 text-black px-3 py-1 font-medium rounded-full text-sm">
              <SlNote /> No Agreement Required
            </span>
          )}
          {listing.noticePeriod === 0 && (
            <span className="flex items-center gap-2 bg-blue-200 text-black px-3 py-1 font-medium rounded-full text-sm">
              <IoTime /> No Notice Period
            </span>
          )}
          {listing.lockinPeriod === 0 && (
            <span className="flex items-center gap-2 bg-blue-200 text-black px-3 py-1 font-medium rounded-full text-sm">
              <GiTakeMyMoney /> No Lock-in Period
            </span>
          )}
        </div>

        {/* Price & Brokerage */}
        <div className="w-full max-w-2xl pt-2 mb-6">
          <h1 className="text-2xl font-bold mb-2">Prices</h1>
          <ul className="space-y-2 ml-6 font-medium text-xl">
            <li className="flex items-center text-gray-700">
              <RiMoneyRupeeCircleFill className="mr-2" />
              <span className="mr-2">Property Price:</span>
              <span className="text-green-600 font-semibold italic">
                ₹{listing.price.toLocaleString("en-IN")}
                {listing.availableFor === "rent" ? "/month" : ""}
              </span>

              {listing.commonFeatures?.includes("priceNegotiable") && (
                <span className="ml-2 text-sm text-blue-600 font-semibold">
                  (Negotiable)
                </span>
              )}
            </li>

            {/* Brokerage */}
            {listing.brokerageFee > 0 && (
              <li className="flex items-center text-gray-700">
                <RiMoneyRupeeCircleFill className="mr-2" />
                <span className="mr-2">Brokerage:</span>
                {listing.brokerageDiscount ? (
                  <div className="flex items-end gap-2">
                    <span className="line-through text-gray-600 text-sm pb-[3px] italic">
                      ₹{listing.brokerageFee}
                    </span>
                    <span className="text-green-600 font-semibold pt-[6px] italic">
                      ₹
                      {(
                        listing.brokerageFee -
                        (listing.brokerageFee * listing.brokerageDiscount) / 100
                      ).toLocaleString("en-IN")}
                    </span>
                    <span className="text-sm text-red-500 pb-[3px]">
                      ({listing.brokerageDiscount}% OFF)
                    </span>
                  </div>
                ) : (
                  <span className="font-semibold italic text-green-600">
                    ₹{listing.brokerageFee.toLocaleString("en-IN")}
                  </span>
                )}
              </li>
            )}
          </ul>
        </div>

        {/* Special Features */}
        {listing.specialFeatures && listing.specialFeatures.length > 0 && (
          <div className="w-full max-w-2xl">
            <h1 className="text-2xl font-bold mb-2">Salient Features</h1>
            <ul className="space-y-2 mb-4 ml-6 font-medium text-lg">
              {listing.specialFeatures.map((feature, index) => (
                <li key={index} className="flex items-center text-gray-700">
                  <MdFeaturedPlayList className="mr-2" />
                  {feature}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Important Notes */}
        <div className="w-full max-w-2xl">
          <h1 className="text-2xl font-bold mb-2">Things to Consider</h1>
          <ul className="space-y-2 mb-4 ml-6 font-medium text-base">
            {listing.agreementPeriod > 0 && (
              <li className="flex items-center text-gray-700">
                <MdStickyNote2 className="mr-2" />
                Minimum Agreement Period: {listing.agreementPeriod} months
              </li>
            )}
            {listing.securityDeposit > 0 && (
              <li className="flex items-center text-gray-700">
                <MdStickyNote2 className="mr-2" />
                Security Deposit: ₹{" "}
                {listing.securityDeposit.toLocaleString("en-IN")}
              </li>
            )}
            {listing.propertyFacing && (
              <li className="flex items-center text-gray-700">
                <MdStickyNote2 className="mr-2" />
                Property Facing:{" "}
                <span className="ml-1 capitalize">
                  {listing.propertyFacing}
                </span>
              </li>
            )}
            {listing.propertyType != "any" && (
              <li className="flex items-center text-gray-700">
                <MdStickyNote2 className="mr-2" />
                Property Type: {listing.propertyType}
              </li>
            )}
            {listing.lockinPeriod > 0 && (
              <li className="flex items-center text-gray-700">
                <MdStickyNote2 className="mr-2" />
                Lock-in Period: {listing.lockinPeriod} months
              </li>
            )}
            {listing.noticePeriod > 0 && (
              <li className="flex items-center text-gray-700">
                <MdStickyNote2 className="mr-2" />
                Notice Period: {listing.noticePeriod} months
              </li>
            )}
            {listing.propertyAge > 0 && (
              <li className="flex items-center text-gray-700">
                <MdStickyNote2 className="mr-2" />
                Property Age: {listing.propertyAge} years
              </li>
            )}
            {listing.furnished === "unfurnished" && (
              <li className="flex items-center text-gray-700">
                <MdStickyNote2 className="mr-2" />
                Furnishing Status: Unfurnished
              </li>
            )}
          </ul>
        </div>

        {/* Contact Info */}
        <div className="w-full max-w-2xl">
          <h2 className="text-2xl font-bold mb-2">Contact Information</h2>
          <div className="space-y-2 mb-4 ml-6 font-semibold text-base">
            {/* Name */}
            <p className="flex items-center gap-2 text-gray-700 capitalize">
              <IoPerson />
              {listing?.user?.userType === "seller" ? "Owner" : "Agent"}:{" "}
              {listing?.user?.name}
            </p>

            {/* Phone */}
            <p className="flex items-center gap-2 text-gray-700">
              <FaPhoneAlt />
              Phone:
              {listing?.user?.phone ? (
                ` ${listing.user.phone}`
              ) : (
                <span className="italic text-gray-600">
                  Phone no. not available!
                </span>
              )}
            </p>

            {/* Email */}
            <p className="flex items-center gap-2 text-gray-700">
              <MdEmail />
              Email:
              <a
                href={`mailto:${
                  listing.user.email
                }?subject=${encodeURIComponent(
                  "Inquiry about your property"
                )}&body=${encodeURIComponent(
                  `Hi ${listing.user.name},\n\nI came across your property listed on dEstate and I'm interested in knowing more about it.\n\nBest regards,\n[Your Name]`
                )}`}
                className="hover:underline hover:text-blue-800"
              >
                {listing.user.email}
              </a>
            </p>
          </div>

          {/* Created & Updated At */}
          <div className="font-bold text-slate-600 mt-6">
            {formattedCreated === formattedUpdated ? (
              <p className="text-gray-750 mt-1">Listed on {formattedCreated}</p>
            ) : (
              <>
                <p className="text-gray-750 mt-1">
                  Last updated on {formattedUpdated}
                </p>
                <p className="text-gray-750">Listed on {formattedCreated}</p>
              </>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col items-center w-full mt-6 gap-4">
          {deleteError && (
            <p className="text-red-600 text-sm font-medium w-full text-left !-mb-4">
              ⚠ {deleteError}
            </p>
          )}
          {isOwner ? (
            <>
              <button
                onClick={() => navigate(`/update-listing/${listing._id}`)}
                className="w-full uppercase tracking-widest font-semibold mt-6 px-6 py-3 -mb-2 bg-green-600 text-white rounded hover:bg-green-700 hover:cursor-pointer"
              >
                Update Listing
              </button>
              <button
                onClick={() => setShowDeleteModal(true)}
                className="w-full uppercase tracking-widest font-semibold mt-6 px-6 py-3 bg-red-600 text-white rounded hover:bg-red-700 hover:cursor-pointer"
              >
                Delete Listing
              </button>
              <Modal
                show={showDeleteModal}
                onClose={() => setShowDeleteModal(false)}
                title="Confirm Delete"
                onSave={confirmDelete}
                saveText="Delete"
                cancelText="Cancel"
              >
                <p>Are you sure you want to delete this listing?</p>
              </Modal>
            </>
          ) : (
            <a
              href={`mailto:${listing.user.email}?subject=${encodeURIComponent(
                "Inquiry about your property"
              )}&body=${encodeURIComponent(
                `Hi ${listing.user.name},\n\nI came across your property listed on dEstate and I'm interested in knowing more about it.\n\nBest regards,\n[Your Name]`
              )}`}
              className="block w-full"
            >
              <button className="w-full uppercase tracking-widest font-semibold mt-6 px-6 py-3 -mb-2 bg-blue-600 text-white rounded hover:bg-blue-700 hover:cursor-pointer">
                Contact{" "}
                {listing?.user?.userType === "seller" ? "Owner" : "Agent"}
              </button>
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

export default EachListing;
