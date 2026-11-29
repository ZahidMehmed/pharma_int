const Supplier = require("../ScheemaModals/supplierModal");
const TransactionRecords = require("../ScheemaModals/Accounts/paymentModal");
const { deleteCloudinaryImage } = require("../MiddleWares/Multer");
const getSupplierDisplayName = (supplier) =>
  String(
    supplier?.name ||
      supplier?.distributor_name ||
      supplier?.company_name ||
      "Supplier",
  ).trim();

const manageSupplierLedger = async (supplier, openingBalance) => {
  let account = await TransactionRecords.findOne({
    partyType: "supplier",
    "supplier.partyId": supplier._id,
  });

  const opening = Math.abs(Number(openingBalance) || 0);
  const partyName = getSupplierDisplayName(supplier);

  if (!account) {
    account = new TransactionRecords({
      partyType: "supplier",
      supplier: {
        partyId: supplier._id,
        partyName,
        openingBalance: opening,
        closingPayable: opening,
        transactions: [],
      },
    });
  } else {
    account.supplier.partyId = supplier._id;
    account.supplier.partyName = partyName;
    account.supplier.openingBalance = opening;
    account.supplier.closingPayable = opening;
  }

  await account.save();
  return account;
};

const normalizeSupplierPayload = (body = {}, files = {}) => {
  const payload = { ...body };

  delete payload.supplierId;
  delete payload.license_document;
  delete payload.authorization_document;

  if (payload.distributor_name !== undefined && !payload.name) {
    payload.name = String(payload.distributor_name).trim();
  } else if (payload.name !== undefined && !payload.distributor_name) {
    payload.distributor_name = String(payload.name).trim();
  }

  if (payload.branch_number != null) {
    payload.branch_number = String(payload.branch_number).trim().toUpperCase();
  }

  if (payload.license_number != null) {
    payload.license_number = String(payload.license_number)
      .trim()
      .toUpperCase();
  }

  if (payload.authorization_number != null) {
    payload.authorization_number = String(payload.authorization_number)
      .trim()
      .toUpperCase();
  }

  Object.assign(payload, getUploadedDocuments(files));

  return payload;
};
const getUploadedDocuments = (files = {}) => ({
  license_document: files.license_document?.[0]?.path,
  authorization_document: files.authorization_document?.[0]?.path,
});

const cleanupUploadedDocuments = async (files = {}) => {
  const documents = Object.values(getUploadedDocuments(files)).filter(Boolean);
  await Promise.all(documents.map(deleteCloudinaryImage));
};

const deleteOldDocuments = async (...documents) => {
  const uniqueDocuments = [...new Set(documents.filter(Boolean))];
  await Promise.all(uniqueDocuments.map(deleteCloudinaryImage));
};
const reqFilePathFallback = (val) =>
  typeof val === "string" && val.trim().length > 0;

const addSupplier = async (req, res) => {
  let savedSupplier;

  try {
    const opening = Number(req.body.openingBalance ?? 0);

    if (!Number.isFinite(opening) || opening < 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid opening balance",
      });
    }

    const normalizedData = normalizeSupplierPayload(req.body, req.files);

    if (req.file?.path && !normalizedData.license_document) {
      normalizedData.license_document = req.file.path;
    }

    savedSupplier = await Supplier.create({
      ...normalizedData,
      openingBalance: opening,
    });

    await manageSupplierLedger(savedSupplier, opening);

    return res.status(201).json({
      success: true,
      message: "Supplier created successfully",
      data: savedSupplier,
    });
  } catch (error) {
    if (savedSupplier) {
      await Supplier.deleteOne({ _id: savedSupplier._id });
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
      message:
        error.code === 11000
          ? "Supplier email or ID already exists"
          : error.message,
    });
  }
};

const getAllSupplier = async (req, res) => {
  try {
    const {
      search = "",
      status = "all",
      company_name,
      branch_number,
    } = req.query;
    const { page, limit } = req.pagination;
    const filter = { ...(req.dateQuery || {}) };

    if (search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const searchRegex = new RegExp(escaped, "i");
      const numericId = Number(search.trim());

      filter.$or = [
        { name: searchRegex },
        { company_name: searchRegex },
        { branch_number: searchRegex },
        { distributor_name: searchRegex },
        { license_number: searchRegex },
        { authorization_number: searchRegex },
        { phone: searchRegex },
        { email: searchRegex },
        { address: searchRegex },
        ...(Number.isInteger(numericId) && numericId > 0
          ? [{ supplierId: numericId }]
          : []),
      ];
    }

    if (company_name && String(company_name).trim()) {
      filter.company_name = new RegExp(
        String(company_name)
          .trim()
          .replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i",
      );
    }

    if (branch_number && String(branch_number).trim()) {
      filter.branch_number = String(branch_number).trim().toUpperCase();
    }

    if (status === "active") {
      filter.isActive = true;
    } else if (status === "inactive") {
      filter.isActive = false;
    } else if (status !== "all") {
      return res.status(400).json({
        success: false,
        message: "Invalid status. Use active, inactive, or all.",
      });
    }

    const query = Supplier.find(filter).sort({
      createdAt: -1,
      _id: -1,
    });

    if (limit !== "all") {
      query.skip((page - 1) * limit).limit(limit);
    }

    const [supplier, totalSuppliers] = await Promise.all([
      query,
      Supplier.countDocuments(filter),
    ]);

    const totalPages = limit === "all" ? 1 : Math.ceil(totalSuppliers / limit);

    return res.status(200).json({
      success: true,
      pagination: {
        totalSuppliers,
        totalPages,
        currentPage: page,
        limit,
        hasNextPage: limit === "all" ? false : page < totalPages,
        hasPrevPage: limit === "all" ? false : page > 1,
      },
      count: supplier.length,
      data: supplier,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getSupplierById = async (req, res) => {
  try {
    const supplier = await Supplier.findById(req.params.id);
    if (!supplier) {
      return res.status(404).json({
        success: false,
        message: "supplier not found",
      });
    }
    res.status(200).json({
      success: true,
      data: supplier,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const updateSupplier = async (req, res) => {
  let documentsSaved = false;

  try {
    const { openingBalance, ...rawSupplierData } = req.body;

    const supplier = await Supplier.findById(req.params.id);

    if (!supplier) {
      await cleanupUploadedDocuments(req.files);

      return res.status(404).json({
        success: false,
        message: "Supplier not found",
      });
    }

    if (openingBalance !== undefined) {
      const opening = Number(openingBalance);

      if (!Number.isFinite(opening) || opening < 0) {
        await cleanupUploadedDocuments(req.files);

        return res.status(400).json({
          success: false,
          message: "Invalid opening balance",
        });
      }

      supplier.openingBalance = opening;
    }

    const oldLicenseDocument = supplier.license_document;
    const oldAuthorizationDocument = supplier.authorization_document;

    const normalizedUpdate = normalizeSupplierPayload(
      rawSupplierData,
      req.files,
    );

    Object.assign(supplier, normalizedUpdate);

    await supplier.save();
    documentsSaved = true;

    const ledger = await manageSupplierLedger(
      supplier,
      Number(supplier.openingBalance) || 0,
    );

    const newLicenseDocument = normalizedUpdate.license_document;
    const newAuthorizationDocument = normalizedUpdate.authorization_document;

    const documentsToDelete = [];

    if (newLicenseDocument && oldLicenseDocument !== newLicenseDocument) {
      documentsToDelete.push(oldLicenseDocument);
    }

    if (
      newAuthorizationDocument &&
      oldAuthorizationDocument !== newAuthorizationDocument
    ) {
      documentsToDelete.push(oldAuthorizationDocument);
    }

    await deleteOldDocuments(...documentsToDelete);

    return res.status(200).json({
      success: true,
      message: "Supplier updated successfully",
      data: supplier,
      ledger: {
        partyName: ledger.supplier.partyName,
        openingBalance: ledger.supplier.openingBalance,
        closingPayable: ledger.supplier.closingPayable,
      },
    });
  } catch (error) {
    if (!documentsSaved) {
      await cleanupUploadedDocuments(req.files);
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: Object.values(error.errors)
          .map((err) => err.message)
          .join(", "),
      });
    }

    return res.status(400).json({
      success: false,
      message:
        error.code === 11000
          ? "Supplier email or ID already exists"
          : error.message,
    });
  }
};
const deleteSupplier = async (req, res) => {
  try {
    const supplier = await Supplier.findById(req.params.id);

    if (!supplier) {
      return res.status(404).json({
        success: false,
        message: "Supplier not found",
      });
    }

    await Supplier.deleteOne({ _id: supplier._id });

    await deleteOldDocuments(
      supplier.license_document,
      supplier.authorization_document,
    );

    return res.status(200).json({
      success: true,
      message: "Supplier and documents deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  addSupplier,
  updateSupplier,
  getAllSupplier,
  getSupplierById,
  deleteSupplier,
};
