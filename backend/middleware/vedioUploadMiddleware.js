const multer = require("multer");

const MAX_VIDEO_SIZE_BYTES = 200 * 1024 * 1024; // 200 MB

const ALLOWED_VIDEO_MIME_TYPES = new Set([
  "video/mp4",
  "video/webm",
  "video/quicktime", // .mov
  "video/x-matroska", // .mkv
  "video/x-msvideo", // .avi
  "video/ogg",
]);

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  if (ALLOWED_VIDEO_MIME_TYPES.has(file.mimetype)) {
    return cb(null, true);
  }
  const err = new Error(
    "Invalid video format. Only MP4, WebM, MOV, MKV, AVI, and OGG are allowed."
  );
  err.statusCode = 400;
  return cb(err, false);
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_VIDEO_SIZE_BYTES,
  },
});

const videoUploadMiddleware = (req, res, next) => {
  const singleUpload = upload.single("video");

  singleUpload(req, res, (err) => {
    if (!err) {
      return next();
    }

    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({
        success: false,
        message: "Video size exceeds the 200 MB limit.",
      });
    }

    return res.status(err.statusCode || 400).json({
      success: false,
      message: err.message || "Video upload failed.",
    });
  });
};

module.exports = videoUploadMiddleware;