const Product = require("../ScheemaModals/itemsModal");
const mongoose = require("mongoose");
const { deleteCloudinaryImage } = require("../MiddleWares/Multer");

const ALLOWED_DOSAGE_FORMS = [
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
];

const validateReferenceIds = (data) => {
  for (const field of ["category", "brand", "unit"]) {
    const value = data[field];

    if (
      value !== undefined &&
      value !== null &&
      value !== "" &&
      !mongoose.Types.ObjectId.isValid(value)
    ) {
      return `Invalid ${field} ID`;
    }
  }

  return null;
};

const normalizeReferenceIds = (data) => {
  for (const field of ["category", "brand", "unit"]) {
    if (data[field] === "" || data[field] === undefined) {
      data[field] = null;
    }
  }

  return data;
};

const normalizeMedicineFields = (data) => {
  if (data.dosageForm === "") {
    delete data.dosageForm;
  }

  if (data.batchNumber !== undefined && data.batchNumber !== null) {
    data.batchNumber = String(data.batchNumber).trim().toUpperCase();
  }

  if (data.expiryDate === "" || data.expiryDate === null) {
    data.expiryDate = undefined;
  }

  return data;
};

const createProduct = async (req, res) => {
  try {
    const productData = { ...req.body };

    if (req.file) {
      productData.image = req.file.path;
    }

    delete productData.categoryName;
    delete productData.brandName;
    delete productData.unitName;

    const referenceError = validateReferenceIds(productData);
    if (referenceError) {
      if (req.file?.path) await deleteCloudinaryImage(req.file.path);
      return res.status(400).json({
        success: false,
        message: referenceError,
      });
    }

    normalizeReferenceIds(productData);
    normalizeMedicineFields(productData);

    const openingStock = Number(productData.openingStock);
    if (!Number.isFinite(openingStock) || openingStock < 0) {
      if (req.file?.path) await deleteCloudinaryImage(req.file.path);
      return res.status(400).json({
        success: false,
        message: "Invalid opening stock",
      });
    }
    productData.openingStock = openingStock;

    productData.stockHistory = [
      {
        productName: productData.name,
        adjustmentType: "opening-stock",
        quantity: openingStock,
        reason: productData.reason || "Opening stock",
        change: openingStock,
        totoalAfter: openingStock,
        date: new Date(),
      },
    ];

    const product = new Product(productData);
    const savedProduct = await product.save();

    return res.status(201).json({
      success: true,
      message: "Medicine product created successfully",
      data: savedProduct,
    });
  } catch (error) {
    if (req.file?.path) {
      await deleteCloudinaryImage(req.file.path);
    }

    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({
        success: false,
        message: messages.join(", "),
      });
    }

    return res.status(400).json({
      success: false,
      message: error.code === 11000 ? "SKU already exists" : error.message,
    });
  }
};

const updateProduct = async (req, res) => {
  let newImageUrl = null;

  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      if (req.file?.path) await deleteCloudinaryImage(req.file.path);
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const existingProduct = await Product.findById(id);

    if (!existingProduct) {
      if (req.file?.path) await deleteCloudinaryImage(req.file.path);
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const updateData = { ...req.body };

    delete updateData.categoryName;
    delete updateData.brandName;
    delete updateData.unitName;
    delete updateData.stockHistory;

    const referenceError = validateReferenceIds(updateData);
    if (referenceError) {
      if (req.file?.path) await deleteCloudinaryImage(req.file.path);
      return res.status(400).json({
        success: false,
        message: referenceError,
      });
    }

    normalizeReferenceIds(updateData);
    normalizeMedicineFields(updateData);

    if (req.file) {
      newImageUrl = req.file.path;
      updateData.image = req.file.path;
    }

    if (updateData.openingStock !== undefined) {
      const newStock = Number(updateData.openingStock);

      if (
        updateData.openingStock === "" ||
        !Number.isFinite(newStock) ||
        newStock < 0
      ) {
        if (newImageUrl) await deleteCloudinaryImage(newImageUrl);
        return res.status(400).json({
          success: false,
          message: "Invalid opening stock",
        });
      }

      updateData.openingStock = newStock;
    }

    const updatedProduct = await Product.findByIdAndUpdate(
      id,
      { $set: updateData },
      {
        new: true,
        runValidators: true,
      },
    );

    if (
      req.file &&
      existingProduct.image &&
      existingProduct.image !== newImageUrl
    ) {
      await deleteCloudinaryImage(existingProduct.image);
    }

    return res.status(200).json({
      success: true,
      message: "Product updated successfully",
      data: updatedProduct,
    });
  } catch (error) {
    if (newImageUrl || req.file?.path) {
      await deleteCloudinaryImage(newImageUrl || req.file.path);
    }

    return res.status(400).json({
      success: false,
      message: error.code === 11000 ? "SKU already exists" : error.message,
    });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    await Product.findByIdAndDelete(id);

    if (product.image) {
      await deleteCloudinaryImage(product.image);
    }

    return res.status(200).json({
      success: true,
      message: "Product and associated image deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Internal server error",
    });
  }
};

const getProducts = async (req, res) => {
  try {
    const {
      search = "",
      category,
      brand,
      unit,
      dosageForm,
      expiringBefore,
      status = "all",
      stockFilter,
      sortBy = "createdAt",
      sortOrder = "desc",
    } = req.query;

    const { page, limit } = req.pagination;
    const query = { ...(req.dateQuery || {}) };

    if (search.trim()) {
      const searchRegex = new RegExp(
        search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i",
      );

      const matchingCategories = await mongoose
        .model("Category")
        .find({
          $or: [
            { name: searchRegex },
            { formula: searchRegex },
            { therapeuticClass: searchRegex },
          ],
        })
        .select("_id");

      query.$or = [
        { name: searchRegex },
        { category: { $in: matchingCategories.map((item) => item._id) } },
      ];
    }

    if (dosageForm && dosageForm !== "all") {
      if (!ALLOWED_DOSAGE_FORMS.includes(dosageForm)) {
        return res.status(400).json({
          success: false,
          message: "Invalid dosageForm filter",
        });
      }
      query.dosageForm = dosageForm;
    }

    if (expiringBefore) {
      const parsedExpiry = new Date(expiringBefore);
      if (Number.isNaN(parsedExpiry.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Invalid expiringBefore date",
        });
      }
      query.expiryDate = { $lte: parsedExpiry };
    }

    if (status === "active") {
      query.isActive = true;
    } else if (status === "inactive") {
      query.isActive = false;
    } else if (status !== "all") {
      return res.status(400).json({
        success: false,
        message: "Status must be active, inactive, or all",
      });
    }

    for (const [field, value] of Object.entries({ category, brand, unit })) {
      if (value) {
        if (!mongoose.Types.ObjectId.isValid(value)) {
          return res.status(400).json({
            success: false,
            message: `Invalid ${field} ID`,
          });
        }

        query[field] = new mongoose.Types.ObjectId(value);
      }
    }

    if (stockFilter === "low-stock") {
      query.$expr = { $lte: ["$openingStock", "$minimumStock"] };
    } else if (stockFilter === "more-stock") {
      query.$expr = { $gt: ["$openingStock", "$minimumStock"] };
    }

    const allowedSortFields = [
      "name",
      "genericName",
      "dosageForm",
      "strength",
      "batchNumber",
      "expiryDate",
      "sku",
      "barcode",
      "createdAt",
      "updatedAt",
      "purchasePrice",
      "salePrice",
      "openingStock",
      "minimumStock",
    ];

    const safeSortBy = allowedSortFields.includes(sortBy)
      ? sortBy
      : "createdAt";

    const sortOptions = {
      [safeSortBy]: sortOrder === "asc" ? 1 : -1,
    };

    const [products, totalProducts] = await Promise.all([
      Product.find(query)
        .populate("category", "name formula therapeuticClass")
        .populate("brand", "name")
        .populate("unit", "name")
        .sort(sortOptions)
        .skip((page - 1) * limit)
        .limit(limit),
      Product.countDocuments(query),
    ]);

    const totalPages = Math.ceil(totalProducts / limit);

    return res.status(200).json({
      success: true,
      pagination: {
        currentPage: page,
        limit,
        totalProducts,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
      count: products.length,
      data: products,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const updateStockAdjustment = async (req, res) => {
  try {
    const { id } = req.params;
    const { adjustmentType, quantity, reason } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    if (!["increase", "decrease"].includes(adjustmentType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid adjustment type",
      });
    }

    const qty = Number(quantity);
    if (!Number.isFinite(qty) || qty <= 0) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be greater than zero",
      });
    }

    const productDoc = await Product.findById(id);
    if (!productDoc) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const currentStock = Number(productDoc.openingStock) || 0;
    let stockChange;

    if (adjustmentType === "increase") {
      stockChange = qty;
    } else {
      if (currentStock <= 0) {
        return res.status(400).json({
          success: false,
          message: "Stock is zero, cannot decrease",
        });
      }

      if (qty > currentStock) {
        return res.status(400).json({
          success: false,
          message: "Insufficient stock",
        });
      }

      stockChange = -qty;
    }

    const updatedStock = currentStock + stockChange;
    productDoc.openingStock = updatedStock;
    productDoc.stockHistory.push({
      productName: productDoc.name,
      adjustmentType,
      quantity: qty,
      reason: reason || "",
      change: stockChange,
      totoalAfter: productDoc.openingStock,
      date: new Date(),
    });

    await productDoc.save();

    return res.status(200).json({
      success: true,
      message: "Stock updated and history saved successfully",
      data: {
        productId: productDoc._id,
        previousStock: currentStock,
        updatedStock,
        latestAdjustment:
          productDoc.stockHistory[productDoc.stockHistory.length - 1],
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Internal server error",
    });
  }
};

const getAllStockHistory = async (req, res) => {
  try {
    const { search = "", adjustmentType = "all" } = req.query;
    const { page, limit } = req.pagination;

    const filter = { ...req.dateQuery };

    if (search.trim()) {
      const searchRegex = new RegExp(
        search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i",
      );

      filter.$or = [
        { name: searchRegex },
        { genericName: searchRegex },
        { batchNumber: searchRegex },
        { sku: searchRegex },
        { "stockHistory.productName": searchRegex },
        { "stockHistory.reason": searchRegex },
      ];
    }

    if (adjustmentType === "increase" || adjustmentType === "decrease") {
      filter["stockHistory.adjustmentType"] = adjustmentType;
    } else if (adjustmentType !== "all") {
      return res.status(400).json({
        success: false,
        message: "Adjustment type must be increase, decrease, or all",
      });
    }

    const result = await Product.aggregate([
      { $unwind: "$stockHistory" },
      { $match: filter },
      {
        $facet: {
          data: [
            { $sort: { "stockHistory.date": -1, "stockHistory._id": -1 } },
            { $skip: (page - 1) * limit },
            { $limit: limit },
            {
              $project: {
                _id: "$stockHistory._id",
                productId: "$_id",
                productName: "$name",
                dosageForm: 1,
                strength: 1,
                batchNumber: 1,
                sku: 1,
                adjustmentType: "$stockHistory.adjustmentType",
                quantity: "$stockHistory.quantity",
                reason: "$stockHistory.reason",
                change: "$stockHistory.change",
                totoalAfter: "$stockHistory.totoalAfter",
                date: "$stockHistory.date",
              },
            },
          ],
          total: [{ $count: "count" }],
        },
      },
    ]);

    const history = result[0]?.data || [];
    const totalHistory = result[0]?.total[0]?.count || 0;
    const totalPages = Math.ceil(totalHistory / limit);

    return res.status(200).json({
      success: true,
      pagination: {
        totalHistory,
        totalPages,
        currentPage: page,
        limit,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
      count: history.length,
      data: history,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createProduct,
  updateProduct,
  deleteProduct,
  getProducts,
  updateStockAdjustment,
  getAllStockHistory,
};
