import { LANGUAGES } from '../utils/constants.js';

const SUPPORTED_LANGUAGES = Object.values(LANGUAGES);

export const localeMiddleware = (req, res, next) => {
  const acceptLanguage = req.headers['accept-language'];
  let locale = LANGUAGES.EN;

  if (acceptLanguage) {
    const preferred = acceptLanguage.split(',')[0].split('-')[0].toLowerCase();
    if (SUPPORTED_LANGUAGES.includes(preferred)) {
      locale = preferred;
    }
  }

  req.locale = locale;
  next();
};
