const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema(
  {
    CategoryID: {
      type: String,
      unique: true,
      default: () => "CAT-" + Math.floor(1000 + Math.random() * 9000),
    },

    name: {
      type: String,
      required: [true, "Category name is required"],
      trim: true,
      unique: true,
      minlength: [2, "Category name must be at least 2 characters long"],
      maxlength: [80, "Category name cannot exceed 80 characters"],
    },

    formula: {
      type: String,
      required: [true, "Medicine formula (salt) is required"],
      trim: true,
      maxlength: [150, "Formula cannot exceed 150 characters"],
    },

    therapeuticClass: {
      type: String,
      required: [true, "Therapeutic class is required"],
      trim: true,
      maxlength: [100, "Therapeutic class cannot exceed 100 characters"],
    },

    description: {
      type: String,
      trim: true,
      maxlength: [500, "Description cannot exceed 500 characters"],
      default: "",
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
);

categorySchema.index({
  name: "text",
  formula: "text",
  therapeuticClass: "text",
});

module.exports = mongoose.model("Category", categorySchema);
