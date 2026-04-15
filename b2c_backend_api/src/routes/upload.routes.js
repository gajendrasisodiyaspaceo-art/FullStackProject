import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware.js';
import { uploadSingle } from '../middleware/upload.middleware.js';
import fileUploadService from '../services/file-upload.service.js';

const router = Router();

// POST /api/v1/upload — upload a single image
router.post('/', authenticate, uploadSingle('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No image file provided',
      });
    }

    const result = await fileUploadService.uploadImage(req.file.buffer, 'uploads');

    res.status(200).json({
      success: true,
      data: {
        url: result.url,
        publicId: result.publicId,
      },
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to upload image',
    });
  }
});

export default router;
