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
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    location: {
      type: String,
      required: true,
      trim: true,
    },
    images: {
      type: [String], // Array of image URLs
      default: [],
    },
    availableFor: {
      type: String,
      enum: ["rent", "sell"],
      default: "rent",
    },
    propertyType: {
      type: String,
      trim: true,
    },
    brokerageFee: {
      type: Number,
      min: 0,
    },
    brokerageDiscount: {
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
    propertySize: {
      type: Number,
      min: 0,
    },
    floorNo: {
      type: Number,
      min: 0,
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

    // ✅ Special features (max 5 highlights)
    specialFeatures: {
      type: [String],
      // validate: {
      //   validator: function (val) {
      //     return val.length <= 5;
      //   },
      //   message: "You can add up to 5 special features only.",
      // },
      default: [],
    },

    propertyAge: {
      type: Number,
      min: 1,
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true, strict: "throw" } // Enforce strict schema to prevent extra fields
);

export default mongoose.model("Listing", listingSchema);
