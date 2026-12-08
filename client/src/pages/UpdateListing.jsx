import { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useForm, useFieldArray } from "react-hook-form";
import API from "../services/api";
import Modal from "../components/Modal";
import {
  getStorage,
  ref,
  uploadBytesResumable,
  getDownloadURL,
  deleteObject,
} from "firebase/storage";
import { app } from "../firebase";
import { useDispatch } from "react-redux";
import { setListings, setListingsLoading } from "../slices/listingsSlice";
import Loader from "../components/Loader";

function UpdateListing() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deletingImageUrl, setDeletingImageUrl] = useState(null);
  const [imageFiles, setImageFiles] = useState([]);
  const [uploadedImages, setUploadedImages] = useState([]);
  const fileInputRef = useRef(null);
  const storage = getStorage(app);
  const {
    register,
    handleSubmit,
    reset,
    control,

    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      title: "",
      description: "",
      location: "",
      availableFor: "rent",
      bedrooms: 1,
      bathrooms: 1,
      furnished: "unfurnished",
      propertyType: "",
      propertyFacing: "north",
      propertySize: null,
      floorNo: 0,
      lockinPeriod: 0,
      noticePeriod: 0,
      agreementPeriod: 0,
      propertyAge: 0,
      commonFeatures: [],
      specialFeatures: [""],
      images: [],
      price: 1,
      brokerageFee: 0,
      brokerageDiscount: 0,
    },
  });
  const { fields, append, remove } = useFieldArray({
    control,
    name: "specialFeatures",
  });
  const dispatch = useDispatch();

  // Auto-clear error after 5 seconds
  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => {
        setError(null);
      }, 10000);

      // Cleanup function to clear timeout if component unmounts or error changes
      return () => clearTimeout(timer);
    }
  }, [error]);

  useEffect(() => {
    const fetchListing = async () => {
      try {
        setLoading(true);
        setError(null);

        const res = await API.get(`/listing/get-listing/${id}`);
        const data = res.data.data;

        if (!data) {
          setError("Listing not found");
          return;
        }

        reset({
          title: data.title || "",
          description: data.description || "",
          location: data.location || "",
          availableFor: data.availableFor || "rent",
          bedrooms: data.bedrooms || 1,
          bathrooms: data.bathrooms || 1,
          furnished: data.furnished || "unfurnished",
          propertyType: data.propertyType || "",
          propertyFacing: data.propertyFacing || "north",
          propertySize: data.propertySize || null,
          floorNo: data.floorNo || 0,
          lockinPeriod: data.lockinPeriod || 0,
          noticePeriod: data.noticePeriod || 0,
          agreementPeriod: data.agreementPeriod || 0,
          propertyAge: data.propertyAge || 0,
          commonFeatures: data.commonFeatures || [],
          specialFeatures: data.specialFeatures?.length
            ? data.specialFeatures
            : [""],
          images: data.images || [],
          price: data.price || 1,
          brokerageFee: data.brokerageFee || 0,
          brokerageDiscount: data.brokerageDiscount || 0,
        });

        // ✅ FIX: Store ONLY plain string URLs
        if (data.images && Array.isArray(data.images)) {
          const plainUrls = data.images
            .map((img) => (typeof img === "string" ? img : img.url || ""))
            .filter(Boolean);

          setUploadedImages(plainUrls);
        }
      } catch (err) {
        console.error("Error fetching listing:", err);
        setError("Failed to load listing data");
      } finally {
        setLoading(false);
      }
    };

    fetchListing();
  }, [id, reset]);

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
    const MAX_IMAGES = 6;

    // Validate file sizes
    const oversizedFiles = files.filter((file) => file.size > MAX_FILE_SIZE);
    if (oversizedFiles.length > 0) {
      // alert(
      //   `The following files exceed 5MB:\n${oversizedFiles
      //     .map((f) => `${f.name} (${(f.size / (1024 * 1024)).toFixed(2)}MB)`)
      //     .join("\n")}`
      // );
      setError(
        `The following files exceed 5MB:\n${oversizedFiles
          .map((f) => `${f.name} (${(f.size / (1024 * 1024)).toFixed(2)}MB)`)
          .join(", ")}`
      );
      e.target.value = "";
      return;
    }

    // Count correctly: uploaded images + pending uploads + new files
    const totalAfterAdding =
      uploadedImages.length + imageFiles.length + files.length;

    if (totalAfterAdding > MAX_IMAGES) {
      const available = MAX_IMAGES - uploadedImages.length - imageFiles.length;
      setError(`You can only add ${available} more image(s).`);
      e.target.value = "";
      return;
    }

    // Only add to imageFiles (upload queue)
    const newPreviews = files.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));

    setImageFiles((prev) => [...prev, ...newPreviews]);
    e.target.value = "";
  };

  const removeImage = async (imageUrl, isPending = false) => {
    try {
      // If it's a pending upload (blob URL)
      if (isPending || imageUrl.startsWith("blob:")) {
        setImageFiles((prev) =>
          prev.filter((item) => item.preview !== imageUrl)
        );
        URL.revokeObjectURL(imageUrl);
        return;
      }

      setDeletingImageUrl(imageUrl);
      // If it's an uploaded Firebase image (client-uploaded URL has /o/...?)
      const decodedUrl = decodeURIComponent(imageUrl);
      const match = decodedUrl.match(/\/o\/(.+?)\?/);
      if (match) {
        const filePath = match[1];
        const imageRef = ref(storage, filePath);
        await deleteObject(imageRef);
      }

      // Remove from uploadedImages (only string URLs); backend also deletes removed storage.googleapis.com images
      const updatedImages = uploadedImages.filter((img) => {
        const url = typeof img === "string" ? img : img.url || "";
        return url !== imageUrl;
      });

      const response = await API.patch(`/listing/update-listing/${id}`, {
        images: updatedImages,
      });

      if (response.data.success) {
        setUploadedImages(updatedImages);
      } else {
        throw new Error("Failed to update database");
      }
    } catch (err) {
      console.error("Error deleting image:", err);
      alert(`Failed to delete image: ${err.message}`);
    } finally {
      setDeletingImageUrl(null);
    }
  };

  const onSubmit = async (formData) => {
    setError(null);
    setUploading(true);

    // validation for checking brokerage fee and property price
    if (formData.brokerageFee > formData.price) {
      setError("Brokerage fee cannot be more than property price.");
      setUploading(false);
      return;
    }

    const uploadedUrls = []; // URLs of successfully uploaded *new* images

    try {
      // 1. Check file sizes BEFORE uploading
      const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB in bytes
      for (const item of imageFiles) {
        if (item.file.size > MAX_FILE_SIZE) {
          throw new Error(
            `File "${item.file.name}" exceeds 5MB limit (${(
              item.file.size /
              (1024 * 1024)
            ).toFixed(2)}MB)`
          );
        }
      }

      // 2. Check total image count
      const existingImageCount = uploadedImages.length;
      const newImageCount = imageFiles.length;
      const totalImageCount = existingImageCount + newImageCount;

      const MAX_IMAGES = 6;
      if (totalImageCount > MAX_IMAGES) {
        throw new Error(
          `Total images cannot exceed ${MAX_IMAGES}. You have ${existingImageCount} existing and trying to add ${newImageCount} more.`
        );
      }

      // --- STEP 1: Upload new images (imageFiles) ---
      if (imageFiles.length > 0) {
        for (const item of imageFiles) {
          const file = item.file;
          const fileName = `${Date.now()}_${file.name}`;
          const storageRef = ref(storage, `listings/${id}/${fileName}`);
          const uploadTask = uploadBytesResumable(storageRef, file);

          const url = await new Promise((resolve, reject) => {
            uploadTask.on(
              "state_changed",
              (snapshot) => {
                // Optional: track progress
                const progress =
                  (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
                console.log(`Upload is ${progress}% done`);
              },
              reject,
              async () => {
                const downloadURL = await getDownloadURL(
                  uploadTask.snapshot.ref
                );
                resolve(downloadURL);
              }
            );
          });

          uploadedUrls.push(url);
        }
      }

      // --- STEP 2: Merge with previously uploaded images ---
      const existingImages = uploadedImages
        .map((img) =>
          typeof img === "string" ? img : img.url || img.preview || ""
        )
        .filter(Boolean);

      const finalImages = [...existingImages, ...uploadedUrls];

      // --- STEP 3: Clean other form fields ---
      const cleanedCommonFeatures = (formData.commonFeatures || []).filter(
        (f) => typeof f === "string" && f.trim() !== ""
      );

      const updatedData = {
        ...formData,
        images: finalImages,
        commonFeatures: cleanedCommonFeatures,
      };

      // --- STEP 4: Send to backend ---
      const response = await API.patch(
        `/listing/update-listing/${id}`,
        updatedData
      );

      if (!response.data.success) {
        throw new Error(response.data.message || "Unexpected server response");
      }

      // --- STEP 5: Update UI state PROPERLY ---
      // Convert all images to string URLs for consistent state
      const normalizedImages = finalImages
        .map((img) =>
          typeof img === "string" ? img : img.url || img.preview || ""
        )
        .filter(Boolean);

      setUploadedImages(normalizedImages);
      setImageFiles([]); // Clear the new files array

      // Refetch listings
      dispatch(setListingsLoading(true));
      try {
        const res = await API.get("/listing/get-all-listings");
        if (res.data.success) {
          dispatch(setListings(res.data.data));
        }
      } catch (err) {
        console.error("Failed to refetch listings:", err);
        setError("Listing updated, but failed to refresh.");
      } finally {
        dispatch(setListingsLoading(false));
      }

      setShowSuccessModal(true);
    } catch (err) {
      console.error("❌ Error during submission:", err);

      // --- ROLLBACK FOR PARTIAL NEW UPLOADS ONLY ---
      if (uploadedUrls.length > 0) {
        console.warn("Rolling back partially uploaded images...");
        try {
          for (const url of uploadedUrls) {
            const imageRef = ref(storage, url);
            await deleteObject(imageRef);
          }
          console.log("✅ Rollback complete");
        } catch (deleteErr) {
          console.error("Failed to clean up partial uploads:", deleteErr);
        }
      }

      // Show user-friendly error message
      setError(err.message || "Failed to update listing! Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const handleSuccessModalClose = () => {
    setShowSuccessModal(false);

    uploadedImages.forEach((img) => {
      if (!img.uploaded && img.url) {
        URL.revokeObjectURL(img.url);
      }
    });

    navigate(`/listing/${id}`);
    // navigate(`/listing/${id}?t=${Date.now()}`);
  };

  if (loading) {
    return <Loader fullPage label="Loading listing..." />;
  }

  // if (error && !isSubmitting) {
  //   return (
  //     <div className="max-w-6xl mx-auto p-4">
  //       <div className="text-red-600 font-semibold text-center">{error}</div>
  //     </div>
  //   );
  // }

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 sm:p-6">
      <h1 className="text-2xl sm:text-4xl font-semibold text-center my-4 sm:my-7 mb-6 sm:mb-10">
        Update Listing
      </h1>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col lg:flex-row gap-8"
      >
        {/* Left column: details */}
        <div className="flex flex-col gap-4 flex-1 min-w-0">
          <div>
            <input
              {...register("title", {
                required: "Title is required",
                minLength: { value: 5, message: "Min 5 characters required" },
                maxLength: { value: 62, message: "Max 62 characters allowed" },
              })}
              type="text"
              placeholder="Title of your property"
              className={`border p-3 rounded-lg w-full focus:outline-none focus:ring-2 ${
                errors.title
                  ? "border-red-500 focus:ring-red-500"
                  : "focus:ring-slate-500"
              }`}
              disabled={isSubmitting}
            />
            {errors.title && (
              <p className="text-red-600 text-sm mt-1">
                {errors.title.message}
              </p>
            )}
          </div>
          <div>
            <textarea
              {...register("description", {
                required: "Description is required",
                minLength: { value: 10, message: "Min 10 characters required" },
              })}
              placeholder="Describe your property"
              className={`border p-3 rounded-lg w-full focus:outline-none focus:ring-2 ${
                errors.description
                  ? "border-red-500 focus:ring-red-500"
                  : "focus:ring-slate-500"
              }`}
              disabled={isSubmitting}
            />
            {errors.description && (
              <p className="text-red-600 text-sm mt-1">
                {errors.description.message}
              </p>
            )}
          </div>
          <div>
            <input
              {...register("location", {
                required: "Location is required",
                minLength: { value: 3, message: "Min 3 characters required" },
                maxLength: { value: 40, message: "Max 40 characters allowed" },
              })}
              type="text"
              placeholder="Address"
              className={`border p-3 rounded-lg w-full focus:outline-none focus:ring-2 ${
                errors.location
                  ? "border-red-500 focus:ring-red-500"
                  : "focus:ring-slate-500"
              }`}
              disabled={isSubmitting}
            />
            {errors.location && (
              <p className="text-red-600 text-sm mt-1">
                {errors.location.message}
              </p>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label htmlFor="availableFor" className="text-sm font-medium">
                Available For
              </label>
              <select
                id="availableFor"
                {...register("availableFor")}
                className="p-3 border rounded-lg w-full min-w-0 bg-white"
                disabled={isSubmitting}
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
                type="number"
                min="1"
                max="10"
                {...register("bedrooms", {
                  required: "Bedrooms count is required",
                  valueAsNumber: true,
                })}
                className="p-3 border rounded-lg w-full min-w-0 bg-white"
                disabled={isSubmitting}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="bathrooms" className="text-sm font-medium">
                Bathrooms
              </label>
              <input
                id="bathrooms"
                type="number"
                min="1"
                max="10"
                {...register("bathrooms", {
                  required: "Bathrooms count is required",
                  valueAsNumber: true,
                })}
                className="p-3 border rounded-lg w-full min-w-0 bg-white"
                disabled={isSubmitting}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="furnished" className="text-sm font-medium">
                Furnished
              </label>
              <select
                id="furnished"
                {...register("furnished")}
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
                {...register("propertyType")}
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
                {...register("propertyFacing")}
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
                type="number"
                min="0"
                max="100000"
                {...register("propertySize", {
                  valueAsNumber: true,
                })}
                className="p-3 border rounded-lg w-full min-w-0 bg-white"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="floorNo" className="text-sm font-medium">
                Floor No.
              </label>
              <input
                id="floorNo"
                type="number"
                min="0"
                max="100"
                {...register("floorNo", {
                  valueAsNumber: true,
                })}
                className="p-3 border rounded-lg w-full min-w-0 bg-white"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="lockinPeriod" className="text-sm font-medium">
                Lock-in Period (in months)
              </label>
              <input
                id="lockinPeriod"
                type="number"
                min="0"
                max="60"
                {...register("lockinPeriod", {
                  valueAsNumber: true,
                })}
                className="p-3 border rounded-lg w-full min-w-0 bg-white"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="noticePeriod" className="text-sm font-medium">
                Notice Period (in months)
              </label>
              <input
                id="noticePeriod"
                type="number"
                min="0"
                max="12"
                {...register("noticePeriod", {
                  valueAsNumber: true,
                })}
                className="p-3 border rounded-lg w-full min-w-0 bg-white"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="agreementPeriod" className="text-sm font-medium">
                Min. Agreement Duration (in months)
              </label>
              <input
                id="agreementPeriod"
                type="number"
                min="0"
                max="200"
                {...register("agreementPeriod", {
                  valueAsNumber: true,
                })}
                className="p-3 border rounded-lg w-full min-w-0 bg-white"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="propertyAge" className="text-sm font-medium">
                Property Age (in years)
              </label>
              <input
                id="propertyAge"
                type="number"
                min="0"
                max="50"
                {...register("propertyAge", {
                  valueAsNumber: true,
                })}
                className="p-3 border rounded-lg w-full min-w-0 bg-white"
              />
            </div>
          </div>

          {/* Common Features Section: Checkboxes */}
          <div className="flex gap-6 flex-wrap mt-5">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                value="parking"
                {...register("commonFeatures")}
                className="w-5 h-5 accent-blue-600"
              />
              Parking
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                value="swimmingPool"
                {...register("commonFeatures")}
                className="w-5 h-5 accent-blue-600"
              />
              Swimming Pool
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                value="powerBackup"
                {...register("commonFeatures")}
                className="w-5 h-5 accent-blue-600"
              />
              Power Backup
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                value="gym"
                {...register("commonFeatures")}
                className="w-5 h-5 accent-blue-600"
              />
              Gym
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                value="liftAvailable"
                {...register("commonFeatures")}
                className="w-5 h-5 accent-blue-600"
              />
              Lift Available
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                value="gatedSociety"
                {...register("commonFeatures")}
                className="w-5 h-5 accent-blue-600"
              />
              Gated Society
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                value="outdoorSportsArea"
                {...register("commonFeatures")}
                className="w-5 h-5 accent-blue-600"
              />
              Outdoor Sports Area
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                value="childrenPlayArea"
                {...register("commonFeatures")}
                className="w-5 h-5 accent-blue-600"
              />
              Children Play Area
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                value="communityHall"
                {...register("commonFeatures")}
                className="w-5 h-5 accent-blue-600"
              />
              Community Hall
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                value="roofTopAccess"
                {...register("commonFeatures")}
                className="w-5 h-5 accent-blue-600"
              />
              Roof Top Access
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                value="security"
                {...register("commonFeatures")}
                className="w-5 h-5 accent-blue-600"
              />
              24/7 Security
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                value="indoorGamesArea"
                {...register("commonFeatures")}
                className="w-5 h-5 accent-blue-600"
              />
              Indoor Games Area
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                value="internet"
                {...register("commonFeatures")}
                className="w-5 h-5 accent-blue-600"
              />
              Wifi
            </label>
          </div>

          {/* Special Features Section */}
          <div className="flex flex-col gap-2 my-4">
            <p className="text-black font-bold text-3xl">Special Features</p>
            {fields.map((field, index) => (
              <div key={field.id} className="flex gap-2 items-start">
                <div className="relative w-full">
                  <textarea
                    {...register(`specialFeatures.${index}`)}
                    placeholder="E.g., Near Dumdum metro station"
                    className="border p-3 rounded-lg w-full"
                  />
                  <button
                    type="button"
                    onClick={() => remove(index)}
                    className="absolute top-0 right-0 bg-red-500 font-semibold text-white px-3 py-1 text-xs hover:bg-red-600 transition-colors rounded-bl-lg rounded-tr-lg hover:cursor-pointer"
                  >
                    REMOVE
                  </button>
                </div>
              </div>
            ))}

            {fields.length < 5 && (
              <button
                type="button"
                className="border p-3 rounded-lg w-full font-semibold tracking-wider bg-gray-300 hover:bg-gray-400 hover:cursor-pointer"
                onClick={() => append("")}
              >
                Add +
              </button>
            )}
          </div>
        </div>

        {/* Right column: images + price */}
        <div className="flex flex-col flex-1 min-w-0 gap-4">
          {/* IMAGE SECTION WILL COME HERE */}
          <p className="font-semibold">
            Images:
            <span className="font-normal text-gray-600 ml-2">
              The first image will be the cover (max 6)
            </span>
          </p>
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
            <input
              ref={fileInputRef}
              type="file"
              id="images"
              accept="image/*"
              multiple
              disabled={uploading || isSubmitting}
              onChange={handleFileChange}
              className="p-3 border rounded w-full min-w-0 bg-white"
            />

            <button
              type="button"
              disabled={uploading || isSubmitting}
              onClick={() => fileInputRef.current?.click()}
              className="p-3 text-green-700 border border-green-700 rounded uppercase hover:shadow-lg disabled:opacity-50 shrink-0"
            >
              {uploading ? (
                <Loader inline size="sm" label="Uploading..." />
              ) : (
                "Upload"
              )}
            </button>
          </div>
          <div className="flex gap-3 flex-wrap mt-3">
            {/* Already uploaded images */}
            {uploadedImages.map((img, index) => {
              const imageUrl = typeof img === "string" ? img : img.url || "";
              const isDeletingThis = deletingImageUrl === imageUrl;
              return (
                <div key={`uploaded-${index}`} className="relative w-24 h-24">
                  <img
                    src={imageUrl}
                    alt={`uploaded-${index}`}
                    className={`w-full h-full object-cover rounded border-2 border-green-500 ${
                      isDeletingThis ? "opacity-40" : ""
                    }`}
                    onError={(e) => (e.target.style.display = "none")}
                  />
                  {isDeletingThis ? (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Loader size="sm" />
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={Boolean(deletingImageUrl)}
                      onClick={() => removeImage(imageUrl, false)}
                      className="absolute -top-2 -right-2 bg-white rounded-full w-6 h-6 flex items-center justify-center text-red-600 shadow-md hover:cursor-pointer text-sm font-semibold leading-none disabled:opacity-50"
                    >
                      ×
                    </button>
                  )}
                </div>
              );
            })}

            {/* Pending uploads (new files) */}
            {imageFiles.map((item, index) => (
              <div key={`pending-${index}`} className="relative w-24 h-24">
                <img
                  src={item.preview}
                  alt={`pending-${index}`}
                  className="w-full h-full object-cover rounded border-2 border-red-500"
                />

                <button
                  type="button"
                  onClick={() => removeImage(item.preview, true)}
                  className="absolute -top-2 -right-2 bg-white rounded-full w-6 h-6 flex items-center justify-center text-red-600 shadow-md hover:cursor-pointer text-sm font-semibold leading-none"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
            <div className="flex flex-col gap-1">
              <label htmlFor="price" className="text-sm font-medium">
                Price (in ₹)
              </label>
              <input
                id="price"
                type="number"
                min="1"
                {...register("price", {
                  valueAsNumber: true,
                })}
                className="p-3 w-full min-w-0 border rounded-lg bg-white"
              />
            </div>
            <label className="flex items-center gap-2 sm:pt-6">
              <input
                type="checkbox"
                value="priceNegotiable"
                {...register("commonFeatures")}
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
                type="number"
                min="1"
                {...register("brokerageFee", {
                  valueAsNumber: true,
                })}
                className="p-3 w-full min-w-0 border rounded-lg bg-white"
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
                type="number"
                min="0"
                max="100"
                {...register("brokerageDiscount", {
                  valueAsNumber: true,
                })}
                className="p-3 w-full min-w-0 border rounded-lg bg-white"
              />
            </div>
          </div>
          {error && (
            <textarea
              className="w-full p-3 bg-red-100 text-red-700 font-semibold
                 rounded-lg border border-red-400"
              rows={2}
              readOnly
              value={error}
            />
          )}
          <button
            type="submit"
            className="mt-2 p-3 bg-slate-700 text-white font-semibold tracking-widest rounded-lg uppercase hover:opacity-95 disabled:opacity-80 transition-opacity h-fit"
            disabled={isSubmitting || uploading || loading}
          >
            {isSubmitting || uploading ? (
              <Loader inline size="sm" label="Updating..." />
            ) : (
              "Update Listing"
            )}
          </button>
        </div>
      </form>
      <Modal
        show={showSuccessModal}
        onClose={handleSuccessModalClose}
        title="Success"
        onSave={handleSuccessModalClose}
        saveText="OK"
        cancelText=""
      >
        <p className="text-center text-gray-700">
          ✅ Listing updated successfully!
        </p>
      </Modal>
    </div>
  );
}

export default UpdateListing;
