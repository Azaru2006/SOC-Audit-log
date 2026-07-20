const multer = require('multer');
const ApiError = require('../utils/ApiError');

const MAX_UPLOAD_MB = Number(process.env.MAX_UPLOAD_MB || 15);

// Use memory storage — files are parsed in-memory and never written to disk,
// which keeps the API stateless and safe for ephemeral hosts like Render.
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const allowed = ['text/csv', 'application/vnd.ms-excel', 'application/json', 'text/plain'];
  if (allowed.includes(file.mimetype) || /\.(csv|json)$/i.test(file.originalname)) {
    cb(null, true);
  } else {
    cb(new ApiError(400, 'Only .csv and .json files are supported'));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_UPLOAD_MB * 1024 * 1024 },
});

module.exports = upload;
