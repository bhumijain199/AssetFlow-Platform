const multer = require('multer');
const multerS3 = require('multer-s3');
const path = require('path');
const fs = require('fs');
const { s3, isS3Configured } = require('../config/s3');

// File filter for allowed extensions
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|pdf|mp4|mov|avi|zip|psd|ai|svg|webp|mkv|txt|doc|docx/;
  const ext = path.extname(file.originalname).toLowerCase().slice(1);
  if (allowedTypes.test(ext)) {
    cb(null, true);
  } else {
    cb(new Error(`File type '.${ext}' is not allowed`));
  }
};

let storage;

if (isS3Configured && s3) {
  // Production mode: S3 storage
  storage = multerS3({
    s3: s3,
    bucket: process.env.AWS_BUCKET_NAME,
    metadata: function (req, file, cb) {
      cb(null, { fieldName: file.fieldname });
    },
    key: function (req, file, cb) {
      const uniqueName = `${Date.now()}-${file.originalname.replace(/\s+/g, '_')}`;
      cb(null, `contentflow/${uniqueName}`);
    }
  });
} else {
  // Local development mode: Disk storage fallback
  const uploadsDir = path.join(__dirname, '../uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  storage = multer.diskStorage({
    destination: function (req, file, cb) {
      cb(null, uploadsDir);
    },
    filename: function (req, file, cb) {
      const uniqueName = `${Date.now()}-${file.originalname.replace(/\s+/g, '_')}`;
      cb(null, uniqueName);
    }
  });
}

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 500 * 1024 * 1024 // 500 MB limit
  },
  fileFilter: fileFilter
});

module.exports = upload;
