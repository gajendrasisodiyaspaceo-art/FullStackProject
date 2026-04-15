import { Router } from 'express';
import * as userController from '../controllers/user.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validation.middleware.js';
import {
  updateProfileSchema,
  changePasswordSchema,
  addressSchema,
  updateAddressSchema,
  notificationPreferencesSchema,
  updateLanguageSchema,
  fcmTokenSchema,
} from '../validators/user.validator.js';

const router = Router();

// All user routes require authentication
router.use(authenticate);

/**
 * @swagger
 * /api/v1/users/me:
 *   get:
 *     tags: [Users]
 *     summary: Get current user profile
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User profile
 */
router.get('/me', userController.getMe);

/**
 * @swagger
 * /api/v1/users/me:
 *   put:
 *     tags: [Users]
 *     summary: Update current user profile
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               firstName: { type: string }
 *               lastName: { type: string }
 *               email: { type: string }
 *               phone: { type: string }
 *               avatar: { type: string }
 *     responses:
 *       200:
 *         description: Profile updated
 */
router.put('/me', validate(updateProfileSchema), userController.updateMe);

/**
 * @swagger
 * /api/v1/users/me/password:
 *   put:
 *     tags: [Users]
 *     summary: Change password
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [currentPassword, newPassword]
 *             properties:
 *               currentPassword: { type: string }
 *               newPassword: { type: string, minLength: 8 }
 *     responses:
 *       200:
 *         description: Password changed
 */
router.put('/me/password', validate(changePasswordSchema), userController.changePassword);

/**
 * @swagger
 * /api/v1/users/me:
 *   delete:
 *     tags: [Users]
 *     summary: Delete (anonymize) account
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Account deleted
 */
router.delete('/me', userController.deleteMe);

/**
 * @swagger
 * /api/v1/users/me/export:
 *   get:
 *     tags: [Users]
 *     summary: Export user data (GDPR)
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User data export
 */
router.get('/me/export', userController.exportData);

/**
 * @swagger
 * /api/v1/users/me/addresses:
 *   post:
 *     tags: [Users]
 *     summary: Add a new address
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Address added
 */
router.post('/me/addresses', validate(addressSchema), userController.addAddress);

/**
 * @swagger
 * /api/v1/users/me/addresses:
 *   get:
 *     tags: [Users]
 *     summary: Get all addresses
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of addresses
 */
router.get('/me/addresses', userController.getAddresses);

/**
 * @swagger
 * /api/v1/users/me/addresses/{id}:
 *   put:
 *     tags: [Users]
 *     summary: Update an address
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Address updated
 */
router.put('/me/addresses/:id', validate(updateAddressSchema), userController.updateAddress);

/**
 * @swagger
 * /api/v1/users/me/addresses/{id}:
 *   delete:
 *     tags: [Users]
 *     summary: Delete an address
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Address deleted
 */
router.delete('/me/addresses/:id', userController.deleteAddress);

/**
 * @swagger
 * /api/v1/users/me/addresses/{id}/default:
 *   put:
 *     tags: [Users]
 *     summary: Set address as default
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Default address set
 */
router.put('/me/addresses/:id/default', userController.setDefaultAddress);

/**
 * @swagger
 * /api/v1/users/me/notification-preferences:
 *   put:
 *     tags: [Users]
 *     summary: Update notification preferences
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Preferences updated
 */
router.put('/me/notification-preferences', validate(notificationPreferencesSchema), userController.updateNotificationPrefs);

/**
 * @swagger
 * /api/v1/users/me/language:
 *   put:
 *     tags: [Users]
 *     summary: Update preferred language
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [language]
 *             properties:
 *               language: { type: string, enum: [en, ar] }
 *     responses:
 *       200:
 *         description: Language updated
 */
router.put('/me/language', validate(updateLanguageSchema), userController.updateLanguage);

/**
 * @swagger
 * /api/v1/users/me/fcm-token:
 *   post:
 *     tags: [Users]
 *     summary: Register FCM token for push notifications
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [token]
 *             properties:
 *               token: { type: string }
 *     responses:
 *       200:
 *         description: FCM token registered
 */
router.post('/me/fcm-token', validate(fcmTokenSchema), userController.registerFcmToken);

/**
 * @swagger
 * /api/v1/users/me/fcm-token:
 *   delete:
 *     tags: [Users]
 *     summary: Remove FCM token (on logout or token refresh)
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [token]
 *             properties:
 *               token: { type: string }
 *     responses:
 *       200:
 *         description: FCM token removed
 */
router.delete('/me/fcm-token', validate(fcmTokenSchema), userController.deleteFcmToken);

export default router;
