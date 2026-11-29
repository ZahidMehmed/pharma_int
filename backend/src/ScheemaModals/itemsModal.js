const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Medicine name is required"],
      trim: true,
      maxlength: [150, "Medicine name cannot exceed 150 characters"],
    },

    genericName: {
      type: String,
      trim: true,
      maxlength: [150, "Generic name cannot exceed 150 characters"],
    },
    mainCategories: {
      type: String,
      required: [true, "Dosage form is required"],
      enum: ["OTC", "POM", "Controlled-Narcotic"],
      default: "OTC",
    },
    dosageForm: {
      type: String,
      required: [true, "Dosage form is required"],
      enum: [
        "Tablet",
        "Capsule",
        "Syrup",
        "Suspension",
        "Ointment",
        "Cream",
        "Gel",
        "Injection",
        "Drops",
        "Inhaler",
        "Spray",
        "Powder",
        "Sachet",
        "Suppository",
        "Lotion",
        "Patch",
      ],
      default: "Tablet",
    },

    strength: {
      type: String,
      trim: true,
    },

    unitsPerStrip: {
      type: Number,
      min: [0, "Units per strip cannot be negative"],
      default: 0,
    },

    sku: {
      type: String,
      trim: true,
      unique: true,
      required: [true, "SKU is required"],
      uppercase: true,
    },

    barcode: {
      type: String,
      trim: true,
    },

    batchNumber: {
      type: String,
      trim: true,
      uppercase: true,
    },

    expiryDate: {
      type: Date,
    },

    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      default: null,
    },

    brand: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "brands",
      default: null,
    },

    unit: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "units",
      default: null,
    },

    purchasePrice: {
      type: Number,
      required: [true, "Purchase price is required"],
      min: [0, "Purchase price cannot be negative"],
    },

    salePrice: {
      type: Number,
      required: [true, "Sale price is required"],
      min: 0,
    },

    openingStock: {
      type: Number,
      required: [true, "Opening stock is required"],
      default: 0,
      min: 0,
    },

    minimumStock: {
      type: Number,
      default: 0,
      min: 0,
    },

    image: {
      type: String,
      trim: true,
    },

    description: {
      type: String,
      trim: true,
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    adjustmentType: {
      type: String,
      enum: ["increase", "decrease"],
    },

    reason: {
      type: String,
      trim: true,
    },

    notes: {
      type: String,
      trim: true,
    },

    stockHistory: [
      {
        productName: {
          type: String,
          trim: true,
          default: "",
        },

        adjustmentType: {
          type: String,
          enum: [
            "increase",
            "decrease",
            "opening-stock",
            "sales",
            "purchases",
            "sale-retuns",
            "purchase-returns",
          ],
          required: true,
        },

        quantity: {
          type: Number,
        },

        unitsPerStrip: {
          type: Number,
          min: 0,
          default: 0,
        },

        reason: {
          type: String,
          trim: true,
          default: "",
        },

        change: {
          type: Number,
        },
        totoalAfter: {
          type: Number,
        },
        date: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  {
    timestamps: true,
  },
);

productSchema.index({ name: "text", genericName: "text", sku: 1, barcode: 1 });
module.exports = mongoose.model("Product", productSchema);
