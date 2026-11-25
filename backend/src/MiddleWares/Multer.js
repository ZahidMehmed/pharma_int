const multer = require("multer");
const cloudinary = require("cloudinary").v2;
const { CloudinaryStorage } = require("multer-storage-cloudinary");

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: "myhissab_uploads",
    allowed_formats: ["jpg", "jpeg", "png", "webp"],
  },
});

const upload = multer({ storage: storage });

// Image upload middleware (kisi bhi field name ke liye)
const uploadImage = (fieldName) => {
  return (req, resp, next) => {
    upload.single(fieldName)(req, resp, (err) => {
      if (err) {
        console.error("Multer upload error:", err);
        return resp
          .status(400)
          .json({ error: err.message || "File upload failed" });
      }
      next();
    });
  };
};

// Exact ID (public_id ya URL) ke against Cloudinary se image delete karne ka helper
const deleteCloudinaryImage = async (imageUrlOrId) => {
  try {
    if (!imageUrlOrId) return;

    let publicId = imageUrlOrId;

    // Agar poora Cloudinary URL pass hua hai to us mein se exact ID (public_id) nikalein:
    if (imageUrlOrId.includes("res.cloudinary.com")) {
      const urlParts = imageUrlOrId.split("/upload/");
      const afterUpload = urlParts.at(1);
      if (!afterUpload) return;

      const withoutVersion = afterUpload.replace(/^v\d+\//, "");
      publicId = withoutVersion.replace(/\.[^/.]+$/, "");
    }

    const result = await cloudinary.uploader.destroy(publicId);
    console.log("Cloudinary Deleted ID:", publicId, "| Result:", result);
    return result;
  } catch (err) {
    console.error("Cloudinary Delete Error:", err.message);
  }
};

module.exports = { upload, uploadImage, deleteCloudinaryImage };
