import mongoose from "mongoose";

const listingSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    location: {
      type: String,
      required: true,
      trim: true,
    },
    availableFor: {
      type: String,
      enum: ["rent", "sell"],
      default: "rent",
    },
    bedrooms: {
      type: Number,
      min: 1,
    },
    bathrooms: {
      type: Number,
      min: 1,
    },
    furnished: {
      type: String,
      enum: ["unfurnished", "semi-furnished", "fully-furnished"],
      default: "unfurnished",
    },
    propertyType: {
      type: String,
      default: "any",
    },
    propertyFacing: {
      type: String,
      enum: [
        "north",
        "south",
        "east",
        "west",
        "northeast",
        "northwest",
        "southeast",
        "southwest",
      ],
    },
    propertySize: {
      type: Number,
      min: 0,
    },
    floorNo: {
      type: Number,
      min: 0,
    },
    lockinPeriod: {
      type: Number,
      min: 0,
    },
    noticePeriod: {
      type: Number,
      min: 0,
    },
    agreementPeriod: {
      type: Number,
      min: 0,
    },
    propertyAge: {
      type: Number,
      min: 0,
    },
    commonFeatures: {
      type: [String],
      enum: [
        "parking",
        "swimmingPool",
        "gym",
        "indoorGamesArea",
        "communityHall",
        "roofTopAccess",
        "childrenPlayArea",
        "outdoorSportsArea",
        "gatedSociety",
        "liftAvailable",
        "security",
        "powerBackup",
        "internet",
        "priceNegotiable",
      ],
      default: [],
    },
    specialFeatures: {
      type: [String],
      default: [],
      set: function (arr) {
        const list = Array.isArray(arr) ? arr : arr ? [arr] : [];
        return list.filter(
          (item) => typeof item === "string" && item.trim() !== ""
        );
      },
    },
    images: {
      type: [String],
      default: [],
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    brokerageFee: {
      type: Number,
      min: 0,
    },
    brokerageDiscount: {
      type: Number,
      min: 0,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true, strict: "throw" }
);

export default mongoose.model("Listing", listingSchema);
