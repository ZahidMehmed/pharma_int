const multer = require("multer");
const cloudinary = require("cloudinary").v2;
const { CloudinaryStorage } = require("multer-storage-cloudinary");

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "myhissab_uploads",
    allowed_formats: ["jpg", "jpeg", "png", "webp", "pdf"],
  },
});

const upload = multer({ storage });

const uploadImage = (fieldName) => (req, res, next) => {
  upload.single(fieldName)(req, res, (err) => {
    if (err) {
      return res.status(400).json({
        success: false,
        message: err.message || "File upload failed",
      });
    }
    next();
  });
};

const uploadFields = (fields) => (req, res, next) => {
  upload.fields(fields)(req, res, (err) => {
    if (err) {
      return res.status(400).json({
        success: false,
        message: err.message || "File upload failed",
      });
    }
    next();
  });
};

const deleteCloudinaryImage = async (imageUrlOrId) => {
  try {
    if (!imageUrlOrId) return;

    let publicId = imageUrlOrId;

    if (imageUrlOrId.includes("res.cloudinary.com")) {
      const afterUpload = imageUrlOrId.split("/upload/")[1];
      if (!afterUpload) return;

      publicId = afterUpload.replace(/^v\d+\//, "").replace(/\.[^/.]+$/, "");
    }

    const result = await cloudinary.uploader.destroy(publicId);
    console.log("Cloudinary Delete:", publicId, result);

    return result;
  } catch (error) {
    console.error("Cloudinary Delete Error:", error.message);
  }
};

module.exports = {
  upload,
  uploadImage,
  uploadFields,
  deleteCloudinaryImage,
};
