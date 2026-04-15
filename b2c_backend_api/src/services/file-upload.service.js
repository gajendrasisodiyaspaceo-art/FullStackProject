import fs from 'fs/promises';
import path from 'path';
import { randomUUID } from 'crypto';
import cloudinary from '../config/cloudinary.js';
import logger from '../utils/logger.js';

const uploadToCloudinary = async (fileBuffer, folder = 'products') => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: `b2c/${folder}`,
        resource_type: 'image',
        transformation: [{ quality: 'auto', fetch_format: 'auto' }],
      },
      (error, result) => {
        if (error) {
          logger.error('Cloudinary upload error:', error);
          return reject(error);
        }
        resolve({
          url: result.secure_url,
          publicId: result.public_id,
          width: result.width,
          height: result.height,
        });
      },
    );
    stream.end(fileBuffer);
  });
};

const deleteFromCloudinary = async (publicId) => {
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    logger.error('Cloudinary delete error:', error);
  }
};

const getBaseUrl = () => {
  if (process.env.BASE_URL) return process.env.BASE_URL;
  const port = process.env.PORT || 5000;
  return `http://localhost:${port}`;
};

const uploadToLocal = async (fileBuffer, folder = 'products') => {
  const dir = path.join(process.cwd(), 'uploads', folder);
  await fs.mkdir(dir, { recursive: true });
  const filename = `${randomUUID()}.jpg`;
  const filePath = path.join(dir, filename);
  await fs.writeFile(filePath, fileBuffer);
  const baseUrl = getBaseUrl();
  return {
    url: `${baseUrl}/uploads/${folder}/${filename}`,
    publicId: filePath,
    width: null,
    height: null,
  };
};

const deleteFromLocal = async (filePath) => {
  try {
    await fs.unlink(filePath);
  } catch (error) {
    if (error.code !== 'ENOENT') {
      logger.error('Local file delete error:', error);
    }
  }
};

const isCloudinaryConfigured = () => {
  return !!(
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
  );
};

const uploadImage = async (fileBuffer, folder = 'products') => {
  if (isCloudinaryConfigured()) {
    return uploadToCloudinary(fileBuffer, folder);
  }
  return uploadToLocal(fileBuffer, folder);
};

const deleteImageFile = async (identifier) => {
  if (isCloudinaryConfigured()) {
    return deleteFromCloudinary(identifier);
  }
  return deleteFromLocal(identifier);
};

export default {
  uploadToCloudinary,
  deleteFromCloudinary,
  uploadToLocal,
  deleteFromLocal,
  isCloudinaryConfigured,
  uploadImage,
  deleteImageFile,
};
