const CATEGORY_LIST = ['Family', 'Friends', 'Office', 'College', 'Emergency'];

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phonePattern = /^\d{10}$/;

function isValidEmail(value) {
  return typeof value === 'string' && emailPattern.test(value.trim());
}

function isValidPhone(value) {
  return typeof value === 'string' && phonePattern.test(value.trim());
}

function isValidCategory(value) {
  return typeof value === 'string' && CATEGORY_LIST.includes(value);
}

function normalizeString(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function validateContactPayload(payload = {}) {
  const name = normalizeString(payload.name);
  const email = normalizeString(payload.email);
  const phone = normalizeString(payload.phone);
  const category = normalizeString(payload.category);

  if (!name || name.length < 2) {
    return 'Name is required and must be at least 2 characters.';
  }

  if (!email || !isValidEmail(email)) {
    return 'A valid email address is required.';
  }

  if (!phone || !isValidPhone(phone)) {
    return 'Phone number is required and must be exactly 10 digits.';
  }

  if (category && !isValidCategory(category)) {
    return `Category must be one of: ${CATEGORY_LIST.join(', ')}.`;
  }

  return null;
}

function validateUserPayload(payload = {}) {
  const username = normalizeString(payload.username);
  const email = normalizeString(payload.email);
  const password = payload.password;

  if (!username || username.length < 2) {
    return 'Name is required and must be at least 2 characters.';
  }

  if (!email || !isValidEmail(email)) {
    return 'A valid email address is required.';
  }

  if (!password || typeof password !== 'string' || password.length < 6) {
    return 'Password is required and must be at least 6 characters.';
  }

  return null;
}

module.exports = {
  CATEGORY_LIST,
  isValidEmail,
  isValidPhone,
  isValidCategory,
  validateContactPayload,
  validateUserPayload,
};
