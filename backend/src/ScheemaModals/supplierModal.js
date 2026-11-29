const mongoose = require("mongoose");

const SupplierScheema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Customer Name is Required"],
      trim: true,
    },
    company_name: {
      type: String,
      required: [true, "Company Name is Required"],
      trim: true,
    },
    branch_number: {
      type: String,
      trim: true,
    },
    distributor_name: {
      type: String,
      required: [true, "Distributor Name is Required"],
      trim: true,
    },
    license_number: {
      type: String,
      required: [true, "License Number is Required"],
      trim: true,
    },
    license_document: {
      type: String,
      trim: true,
    },
    authorization_number: {
      type: String,
      trim: true,
    },
    authorization_document: {
      type: String,
      trim: true,
    },
    phone: {
      type: String,
      trim: true,
      required: [true, "Phone Number is Required"],
      match: [/^[0-9+\-\s()]*$/, "Please! Add valid number "],
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      required: [true, "Email is Required"],
      unique: true,
      match: [/^\S+@\S+\.\S+$/, "Please! Add valid email"],
    },
    address: {
      type: String,
      trim: true,
    },
    openingBalance: {
      type: Number,
      default: 0,
      required: true,
    },
    creditLimit: {
      type: Number,
      default: 0,
      required: true,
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

module.exports = mongoose.model("Supllier", SupplierScheema);
