import multer from 'multer';
import { AppError } from '../utils/helpers.js';

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new AppError({ code: 'UPLOAD_001', message: 'Only image files are allowed', statusCode: 400 }), false);
  }
};

export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
});

export const uploadSingle = (fieldName = 'image') => upload.single(fieldName);
export const uploadMultiple = (fieldName = 'images', maxCount = 5) => upload.array(fieldName, maxCount);
