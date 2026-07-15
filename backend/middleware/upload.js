const multer = require('multer');
const path = require('path');
const fs = require('fs');

const UPLOAD_ROOT = path.join(__dirname, '..', 'uploads');

function ensureDirectory(folder) {
  const fullPath = path.join(UPLOAD_ROOT, folder);
  if (!fs.existsSync(fullPath)) {
    fs.mkdirSync(fullPath, { recursive: true });
  }
  return fullPath;
}

function buildStorage(folder) {
  const destination = ensureDirectory(folder);

  return multer.diskStorage({
    destination,
    filename(req, file, cb) {
      const safeName = file.originalname.replace(/\s+/g, '-').replace(/[^a-zA-Z0-9.-]/g, '');
      cb(null, `${Date.now()}-${safeName}`);
    },
  });
}

function imageUpload(folder) {
  const storage = buildStorage(folder);

  return multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter(req, file, cb) {
      const allowed = /jpeg|jpg|png|gif/;
      const extension = path.extname(file.originalname).toLowerCase();
      const mimeType = file.mimetype;
      if (allowed.test(extension) && allowed.test(mimeType)) {
        return cb(null, true);
      }
      cb(new Error('Only image files are allowed.'));
    },
  }).single('photo');
}

function fileUpload(folder, fieldName = 'file') {
  const storage = buildStorage(folder);

  return multer({
    storage,
    limits: { fileSize: 10 * 1024 * 1024 },
    fileFilter(req, file, cb) {
      cb(null, true);
    },
  }).single(fieldName);
}

module.exports = {
  imageUpload,
  fileUpload,
};
