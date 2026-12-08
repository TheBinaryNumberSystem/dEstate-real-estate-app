import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api.js";
import Loader from "../components/Loader";

// Initial form state
const INITIAL = {
  title: "",
  description: "",
  location: "",
  availableFor: "rent",
  bedrooms: 1,
  bathrooms: 1,
  furnished: "unfurnished",
  propertyType: "",
  propertyFacing: "north",
  propertySize: 0,
  floorNo: 0,
  lockinPeriod: 0,
  noticePeriod: 0,
  agreementPeriod: 0,
  propertyAge: 0,
  commonFeatures: [], // ✅ single array instead of many booleans
  specialFeatures: [""], // ✅ schema calls this specialFeatures (array)
  images: [], // array of file URLs (server will populate)
  price: 0,
  brokerageFee: 0,
  brokerageDiscount: 0,
};

export default function CreateListing() {
  const [formData, setFormData] = useState(INITIAL);
  const [files, setFiles] = useState([]); // File objects
  const [previews, setPreviews] = useState([]); // object URLs
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "number" ? Number(value) : value,
    }));
  };

  const handleCommonFeaturesChange = (e) => {
    const { value, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      commonFeatures: checked
        ? [...prev.commonFeatures, value]
        : prev.commonFeatures.filter((f) => f !== value),
    }));
  };

  const handleAddSpecialFeature = () => {
    if (formData.specialFeatures.length < 5) {
      setFormData((prev) => ({
        ...prev,
        specialFeatures: [...prev.specialFeatures, ""],
      }));
    }
  };

  // Update a specific textarea
  const handleSpecialFeatureChange = (index, value) => {
    const updated = [...formData.specialFeatures];
    updated[index] = value;
    setFormData((prev) => ({ ...prev, specialFeatures: updated }));
  };

  const handleImageUpload = () => {
    document.getElementById("images").click();
  };

  const handleFileChange = (e) => {
    const selected = Array.from(e.target.files || []);

    // check file size
    const overSize = selected.find((f) => f.size > 5 * 1024 * 1024);
    if (overSize) {
      setError("Each image must be under 5MB.");
      return;
    }

    // build new previews with unique IDs
    const newPreviews = selected.map((file, index) => ({
      id: crypto.randomUUID ? crypto.randomUUID() : Date.now() + index,
      url: URL.createObjectURL(file),
      file,
    }));

    // append instead of replacing
    setPreviews((prev) => {
      const merged = [...prev, ...newPreviews].slice(0, 6);
      return merged;
    });

    setFiles((prev) => {
      const merged = [...prev, ...selected].slice(0, 6);
      return merged;
    });

    setError("");
  };

  const removeImage = (id) => {
    // Clean up blob URL before removing
    const toRemove = previews.find((p) => p.id === id);
    if (toRemove) {
      URL.revokeObjectURL(toRemove.url); // 🧹 free memory
    }

    // Update previews
    setPreviews((prev) => prev.filter((p) => p.id !== id));

    // Update files (match indices correctly)
    setFiles((prevFiles) =>
      prevFiles.filter((_, index) => previews[index]?.id !== id)
    );
  };

  const previewsRef = useRef([]);
  previewsRef.current = previews;

  // cleanup object URLs only on unmount
  useEffect(() => {
    return () => {
      previewsRef.current.forEach((p) => {
        if (p?.url) URL.revokeObjectURL(p.url);
      });
    };
  }, []);

  // Simple client validation (extend as needed)
  const validate = () => {
    if (!formData.title.trim()) return "Title is required.";
    if (!formData.price || Number(formData.price) <= 0)
      return "Please enter a valid price.";
    if (!formData.location.trim()) return "Address is required.";
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // basic validation
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    if (files.length > 6) {
      setError("Max 6 images allowed");
      return;
    }

    // a validation for checking brokerage fee and property price
    if (formData.brokerageFee > formData.price) {
      setError("Brokerage fee cannot be more than property price.");
      return;
    }

    const payload = new FormData();

    // append form fields
    Object.entries(formData).forEach(([key, value]) => {
      if (Array.isArray(value)) {
        // only append non-empty, trimmed values from arrays
        value.forEach((item) => {
          if (item && item.trim() !== "") {
            payload.append(key, item.trim());
          }
        });
      } else if (typeof value === "boolean") {
        // convert booleans to string
        payload.append(key, value ? "true" : "false");
      } else if (value !== "" && value !== null && value !== undefined) {
        // append only meaningful values
        payload.append(key, value);
      }
    });

    // append files
    files.forEach((file) => payload.append("images", file));

    try {
      setUploading(true);
      const res = await API.post("/listing/create-listing", payload);

      // const listingId = res.data.listing?._id;
      const listingId = res.data?.data?._id;

      // 🧹 cleanup blob URLs after successful submit
      previews.forEach((p) => URL.revokeObjectURL(p.url));
      setPreviews([]);
      setFiles([]);

      navigate(`/listing/${listingId}`);
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 sm:p-6">
      <h1 className="text-2xl sm:text-4xl font-semibold text-center my-4 sm:my-7 mb-6 sm:mb-10">
        Create Listing
      </h1>

      <form onSubmit={handleSubmit} className="flex flex-col lg:flex-row gap-8">
        <div className="flex flex-col gap-4 flex-1 min-w-0">
          <input
            name="title"
            type="text"
            placeholder="Title of your property"
            className="border p-3 rounded-lg"
            maxLength={62}
            minLength={5}
            required
            onChange={handleChange}
            value={formData.title}
          />

          <textarea
            name="description"
            placeholder="Describe your property"
            className="border p-3 rounded-lg"
            required
            onChange={handleChange}
            value={formData.description}
          />

          <input
            name="location"
            type="text"
            placeholder="Address"
            className="border p-3 rounded-lg"
            required
            onChange={handleChange}
            value={formData.location}
          />

          {/* small example of grouped fields (use name attrs) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label htmlFor="availableFor" className="text-sm font-medium">
                Available For
              </label>
              <select
                id="availableFor"
                name="availableFor"
                value={formData.availableFor}
                onChange={handleChange}
                className="p-3 border rounded-lg w-full min-w-0 bg-white"
              >
                <option value="rent">Rent</option>
                <option value="sell">Sell</option>
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="bedrooms" className="text-sm font-medium">
                Bedrooms
              </label>
              <input
                id="bedrooms"
                name="bedrooms"
                type="number"
                min="1"
                max="10"
                className="p-3 border rounded-lg w-full min-w-0 bg-white"
                onChange={handleChange}
                value={formData.bedrooms}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="bathrooms" className="text-sm font-medium">
                Bathrooms
              </label>
              <input
                id="bathrooms"
                name="bathrooms"
                type="number"
                min="1"
                max="10"
                className="p-3 border rounded-lg w-full min-w-0 bg-white"
                onChange={handleChange}
                value={formData.bathrooms}
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="furnished" className="text-sm font-medium">
                Furnished
              </label>
              <select
                id="furnished"
                name="furnished"
                value={formData.furnished}
                onChange={handleChange}
                className="p-3 border rounded-lg w-full min-w-0 bg-white"
              >
                <option value="unfurnished">Unfurnished</option>
                <option value="semi-furnished">Semi-furnished</option>
                <option value="fully-furnished">Fully-furnished</option>
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="propertyType" className="text-sm font-medium">
                Property Type
              </label>
              <select
                id="propertyType"
                name="propertyType"
                value={formData.propertyType}
                onChange={handleChange}
                className="p-3 border rounded-lg w-full min-w-0 bg-white"
              >
                <option value="" disabled>
                  Select type
                </option>
                <option value="flat">Flat</option>
                <option value="house">House</option>
                <option value="studio">Studio Apartment</option>
                <option value="villa">Villa</option>
                <option value="penthouse">Penthouse</option>
                <option value="farmhouse">Farmhouse</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="propertyFacing" className="text-sm font-medium">
                Property Facing
              </label>
              <select
                id="propertyFacing"
                name="propertyFacing"
                value={formData.propertyFacing}
                onChange={handleChange}
                className="p-3 border rounded-lg w-full min-w-0 bg-white"
              >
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
            <div className="flex flex-col gap-1">
              <label htmlFor="propertySize" className="text-sm font-medium">
                Approx. Property Size (in sq. ft.)
              </label>
              <input
                id="propertySize"
                name="propertySize"
                type="number"
                min="0"
                max="100000"
                className="p-3 border rounded-lg w-full min-w-0 bg-white"
                onChange={handleChange}
                value={formData.propertySize}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="floorNo" className="text-sm font-medium">
                Floor No.
              </label>
              <input
                id="floorNo"
                name="floorNo"
                type="number"
                min="0"
                max="100"
                className="p-3 border rounded-lg w-full min-w-0 bg-white"
                onChange={handleChange}
                value={formData.floorNo}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="lockinPeriod" className="text-sm font-medium">
                Lock-in Period (in months)
              </label>
              <input
                id="lockinPeriod"
                name="lockinPeriod"
                type="number"
                min="0"
                max="60"
                className="p-3 border rounded-lg w-full min-w-0 bg-white"
                onChange={handleChange}
                value={formData.lockinPeriod}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="noticePeriod" className="text-sm font-medium">
                Notice Period (in months)
              </label>
              <input
                id="noticePeriod"
                name="noticePeriod"
                type="number"
                min="0"
                max="12"
                className="p-3 border rounded-lg w-full min-w-0 bg-white"
                onChange={handleChange}
                value={formData.noticePeriod}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="agreementPeriod" className="text-sm font-medium">
                Min. Agreement Duration (in months)
              </label>
              <input
                id="agreementPeriod"
                name="agreementPeriod"
                type="number"
                min="0"
                max="200"
                className="p-3 border rounded-lg w-full min-w-0 bg-white"
                onChange={handleChange}
                value={formData.agreementPeriod}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="propertyAge" className="text-sm font-medium">
                Property Age (in years)
              </label>
              <input
                id="propertyAge"
                name="propertyAge"
                type="number"
                min="0"
                max="50"
                className="p-3 border rounded-lg w-full min-w-0 bg-white"
                onChange={handleChange}
                value={formData.propertyAge}
              />
            </div>
          </div>

          {/* Features checkboxes */}
          <div className="flex gap-6 flex-wrap mt-5">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                value="parking"
                checked={formData.commonFeatures.includes("parking")}
                onChange={handleCommonFeaturesChange}
                className="w-5 h-5 accent-blue-600"
              />
              Parking
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                value="swimmingPool"
                checked={formData.commonFeatures.includes("swimmingPool")}
                onChange={handleCommonFeaturesChange}
                className="w-5 h-5 accent-blue-600"
              />
              Swimming Pool
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                value="powerBackup"
                checked={formData.commonFeatures.includes("powerBackup")}
                onChange={handleCommonFeaturesChange}
                className="w-5 h-5 accent-blue-600"
              />
              Power Backup
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                value="gym"
                checked={formData.commonFeatures.includes("gym")}
                onChange={handleCommonFeaturesChange}
                className="w-5 h-5 accent-blue-600"
              />
              Gym
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                value="liftAvailable"
                checked={formData.commonFeatures.includes("liftAvailable")}
                onChange={handleCommonFeaturesChange}
                className="w-5 h-5 accent-blue-600"
              />
              Lift Available
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                value="gatedSociety"
                checked={formData.commonFeatures.includes("gatedSociety")}
                onChange={handleCommonFeaturesChange}
                className="w-5 h-5 accent-blue-600"
              />
              Gated Society
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                value="outdoorSportsArea"
                checked={formData.commonFeatures.includes("outdoorSportsArea")}
                onChange={handleCommonFeaturesChange}
                className="w-5 h-5 accent-blue-600"
              />
              Outdoor Sports Area
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                value="childrenPlayArea"
                checked={formData.commonFeatures.includes("childrenPlayArea")}
                onChange={handleCommonFeaturesChange}
                className="w-5 h-5 accent-blue-600"
              />
              Children Play Area
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                value="communityHall"
                checked={formData.commonFeatures.includes("communityHall")}
                onChange={handleCommonFeaturesChange}
                className="w-5 h-5 accent-blue-600"
              />
              Community Hall
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                value="roofTopAccess"
                checked={formData.commonFeatures.includes("roofTopAccess")}
                onChange={handleCommonFeaturesChange}
                className="w-5 h-5 accent-blue-600"
              />
              Roof Top Accessble
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                value="security"
                checked={formData.commonFeatures.includes("security")}
                onChange={handleCommonFeaturesChange}
                className="w-5 h-5 accent-blue-600"
              />
              24/7 Security
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                value="indoorGamesArea"
                checked={formData.commonFeatures.includes("indoorGamesArea")}
                onChange={handleCommonFeaturesChange}
                className="w-5 h-5 accent-blue-600"
              />
              Indoor Games Area
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                value="internet"
                checked={formData.commonFeatures.includes("internet")}
                onChange={handleCommonFeaturesChange}
                className="w-5 h-5 accent-blue-600"
              />
              Wifi
            </label>
          </div>

          <div className="flex flex-col gap-2 my-4">
            <p className="text-black font-bold text-3xl">Special Features</p>

            {formData.specialFeatures.map((feature, index) => (
              <div key={index} className="flex gap-2 items-start">
                <textarea
                  value={feature}
                  onChange={(e) =>
                    handleSpecialFeatureChange(index, e.target.value)
                  }
                  placeholder="E.g., Near Dumdum metro station"
                  className="border p-3 rounded-lg w-full"
                />
              </div>
            ))}

            {formData.specialFeatures.length < 5 && (
              <button
                type="button"
                className="border p-3 rounded-lg w-full font-semibold tracking-wider bg-gray-300 hover:bg-gray-400 hover:cursor-pointer"
                onClick={handleAddSpecialFeature}
              >
                Add+
              </button>
            )}
          </div>
        </div>

        {/* Right column: images + price */}
        <div className="flex flex-col flex-1 min-w-0 gap-4">
          <p className="font-semibold">
            Images:
            <span className="font-normal text-gray-600 ml-2">
              The first image will be the cover (max 6)
            </span>
          </p>

          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
            <input
              type="file"
              id="images"
              accept="image/*"
              multiple
              disabled={uploading || previews.length >= 6}
              onChange={handleFileChange}
              className="p-3 border rounded w-full min-w-0 bg-white"
            />
            <button
              type="button"
              disabled={uploading || previews.length >= 6}
              onClick={handleImageUpload}
              className="p-3 text-green-700 border border-green-700 rounded uppercase hover:shadow-lg disabled:opacity-50 shrink-0"
            >
              {uploading ? (
                <Loader inline size="sm" label="Uploading..." />
              ) : (
                "Upload"
              )}
            </button>
          </div>
          {previews.length > 0 && (
            <div className="flex gap-3 flex-wrap">
              {previews.map((preview) => (
                <div key={preview.id} className="relative w-24 h-24">
                  <img
                    src={preview.url}
                    alt="preview"
                    className="w-full h-full object-cover rounded"
                  />
                  <button
                    type="button"
                    onClick={() => removeImage(preview.id)}
                    className="absolute -top-2 -right-2 bg-white rounded-full w-6 h-6 flex items-center justify-center text-red-600 shadow-md hover:cursor-pointer text-sm font-semibold leading-none"
                    aria-label="Remove image"
                  >
                    x
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
            <div className="flex flex-col gap-1">
              <label htmlFor="price" className="text-sm font-medium">
                Price (in ₹)
              </label>
              <input
                id="price"
                name="price"
                type="number"
                min="0"
                className="p-3 border rounded-lg w-full min-w-0 bg-white"
                onChange={handleChange}
                value={formData.price}
              />
            </div>

            <label className="flex items-center gap-2 sm:pt-6">
              <input
                type="checkbox"
                value="priceNegotiable"
                checked={formData.commonFeatures.includes("priceNegotiable")}
                onChange={handleCommonFeaturesChange}
                className="w-4 h-4 accent-blue-600"
              />
              Price Negotiable
            </label>

            <div className="flex flex-col gap-1">
              <label htmlFor="brokerageFee" className="text-sm font-medium">
                Brokerage Fee (in ₹)
              </label>
              <input
                id="brokerageFee"
                name="brokerageFee"
                type="number"
                min="0"
                max="100000"
                className="p-3 border rounded-lg w-full min-w-0 bg-white"
                onChange={handleChange}
                value={formData.brokerageFee}
              />
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="brokerageDiscount"
                className="text-sm font-medium"
              >
                Brokerage Discount (in %)
              </label>
              <input
                id="brokerageDiscount"
                name="brokerageDiscount"
                type="number"
                min="0"
                max="100"
                className="p-3 border rounded-lg w-full min-w-0 bg-white"
                onChange={handleChange}
                value={formData.brokerageDiscount}
              />
            </div>
          </div>

          {error && <p className="text-red-600 mt-2">{error}</p>}

          <button
            type="submit"
            className="p-3 bg-slate-700 text-white font-semibold tracking-widest rounded-lg uppercase hover:opacity-95 disabled:opacity-80"
            disabled={uploading}
          >
            {uploading ? (
              <Loader inline size="sm" label="Creating..." />
            ) : (
              "Create listing"
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
