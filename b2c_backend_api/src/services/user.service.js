import User from '../models/User.js';
import { AppError } from '../utils/helpers.js';
import ERROR_CODES from '../utils/error-codes.js';

const MAX_ADDRESSES = 10;

const getProfile = async (userId) => {
  const user = await User.findById(userId);
  if (!user) throw new AppError(ERROR_CODES.USER_001);
  return user;
};

const updateProfile = async (userId, data) => {
  const { email, phone, ...updateData } = data;

  if (email) {
    const existing = await User.findOne({ email, _id: { $ne: userId } });
    if (existing) throw new AppError(ERROR_CODES.AUTH_003);
    updateData.email = email;
  }

  if (phone) {
    const existing = await User.findOne({ phone, _id: { $ne: userId } });
    if (existing) throw new AppError(ERROR_CODES.AUTH_004);
    updateData.phone = phone;
    updateData.isPhoneVerified = false;
  }

  const user = await User.findByIdAndUpdate(userId, updateData, {
    new: true,
    runValidators: true,
  });

  if (!user) throw new AppError(ERROR_CODES.USER_001);
  return user;
};

const changePassword = async (userId, { currentPassword, newPassword }) => {
  const user = await User.findById(userId).select('+password');
  if (!user) throw new AppError(ERROR_CODES.USER_001);

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) throw new AppError(ERROR_CODES.USER_002);

  user.password = newPassword;
  user.refreshTokens = [];
  await user.save();

  return { message: 'Password changed successfully' };
};

const deleteAccount = async (userId) => {
  const user = await User.findById(userId);
  if (!user) throw new AppError(ERROR_CODES.USER_001);

  // GDPR: anonymize data instead of hard delete
  user.email = `deleted_${userId}@anonymous.com`;
  user.phone = undefined;
  user.firstName = 'Deleted';
  user.lastName = 'User';
  user.avatar = undefined;
  user.isActive = false;
  user.addresses = [];
  user.savedCards = [];
  user.fcmTokens = [];
  user.refreshTokens = [];
  user.deletedAt = new Date();
  await user.save();

  return { message: 'Account deleted successfully' };
};

const exportUserData = async (userId) => {
  const user = await User.findById(userId);
  if (!user) throw new AppError(ERROR_CODES.USER_001);

  return {
    personalInfo: {
      email: user.email,
      phone: user.phone,
      firstName: user.firstName,
      lastName: user.lastName,
      preferredLanguage: user.preferredLanguage,
    },
    addresses: user.addresses,
    notificationPreferences: user.notificationPreferences,
    accountInfo: {
      role: user.role,
      authProvider: user.authProvider,
      isEmailVerified: user.isEmailVerified,
      isPhoneVerified: user.isPhoneVerified,
      createdAt: user.createdAt,
      lastLoginAt: user.lastLoginAt,
    },
  };
};

const addAddress = async (userId, addressData) => {
  const user = await User.findById(userId);
  if (!user) throw new AppError(ERROR_CODES.USER_001);

  if (user.addresses.length >= MAX_ADDRESSES) {
    throw new AppError(ERROR_CODES.USER_004);
  }

  if (addressData.isDefault || user.addresses.length === 0) {
    user.addresses.forEach((addr) => { addr.isDefault = false; });
    addressData.isDefault = true;
  }

  user.addresses.push(addressData);
  await user.save();

  return user.addresses[user.addresses.length - 1];
};

const getAddresses = async (userId) => {
  const user = await User.findById(userId);
  if (!user) throw new AppError(ERROR_CODES.USER_001);
  return user.addresses;
};

const updateAddress = async (userId, addressId, data) => {
  const user = await User.findById(userId);
  if (!user) throw new AppError(ERROR_CODES.USER_001);

  const address = user.addresses.id(addressId);
  if (!address) throw new AppError(ERROR_CODES.USER_003);

  Object.assign(address, data);

  if (data.isDefault) {
    user.addresses.forEach((addr) => {
      addr.isDefault = addr._id.toString() === addressId;
    });
  }

  await user.save();
  return address;
};

const deleteAddress = async (userId, addressId) => {
  const user = await User.findById(userId);
  if (!user) throw new AppError(ERROR_CODES.USER_001);

  const address = user.addresses.id(addressId);
  if (!address) throw new AppError(ERROR_CODES.USER_003);

  if (address.isDefault && user.addresses.length > 1) {
    throw new AppError(ERROR_CODES.USER_005);
  }

  user.addresses.pull(addressId);

  // Set first remaining address as default if needed
  if (user.addresses.length > 0 && !user.addresses.some((a) => a.isDefault)) {
    user.addresses[0].isDefault = true;
  }

  await user.save();
  return { message: 'Address deleted successfully' };
};

const setDefaultAddress = async (userId, addressId) => {
  const user = await User.findById(userId);
  if (!user) throw new AppError(ERROR_CODES.USER_001);

  const address = user.addresses.id(addressId);
  if (!address) throw new AppError(ERROR_CODES.USER_003);

  user.addresses.forEach((addr) => {
    addr.isDefault = addr._id.toString() === addressId;
  });

  await user.save();
  return address;
};

const updateNotificationPreferences = async (userId, prefs) => {
  const user = await User.findById(userId);
  if (!user) throw new AppError(ERROR_CODES.USER_001);

  Object.assign(user.notificationPreferences, prefs);
  await user.save();

  return user.notificationPreferences;
};

const updateLanguage = async (userId, language) => {
  const user = await User.findByIdAndUpdate(
    userId,
    { preferredLanguage: language },
    { new: true },
  );
  if (!user) throw new AppError(ERROR_CODES.USER_001);
  return user;
};

const registerFcmToken = async (userId, token) => {
  const user = await User.findById(userId);
  if (!user) throw new AppError(ERROR_CODES.USER_001);

  if (!user.fcmTokens.includes(token)) {
    // Keep only the new token — old tokens for same device cause duplicates
    user.fcmTokens = [token];
    await user.save();
  }

  return { message: 'FCM token registered' };
};

const deleteFcmToken = async (userId, token) => {
  await User.findByIdAndUpdate(userId, { $pull: { fcmTokens: token } });
  return { message: 'FCM token removed' };
};

export default {
  getProfile,
  updateProfile,
  changePassword,
  deleteAccount,
  exportUserData,
  addAddress,
  getAddresses,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
  updateNotificationPreferences,
  updateLanguage,
  registerFcmToken,
  deleteFcmToken,
};
