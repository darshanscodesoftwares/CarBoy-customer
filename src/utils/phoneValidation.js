/**
 * Indian phone number validation (10 digits, starts with 6-9)
 * Strips +91/91/0 prefix before validating
 */

export function sanitizePhone(value) {
  // Remove all non-digits
  let digits = value.replace(/\D/g, "");
  // Strip leading 91 (country code) if 12 digits
  if (digits.length === 12 && digits.startsWith("91")) {
    digits = digits.slice(2);
  }
  // Strip leading 0 if 11 digits
  if (digits.length === 11 && digits.startsWith("0")) {
    digits = digits.slice(1);
  }
  // Limit to 10 digits
  return digits.slice(0, 10);
}

export function isValidIndianPhone(phone) {
  const digits = sanitizePhone(phone);
  return /^[6-9]\d{9}$/.test(digits);
}

export function phoneError(phone) {
  if (!phone || !phone.trim()) return "";
  const digits = sanitizePhone(phone);
  if (digits.length === 0) return "";
  if (digits.length < 10) return "Phone number must be 10 digits";
  if (!/^[6-9]/.test(digits)) return "Phone number must start with 6, 7, 8, or 9";
  if (!isValidIndianPhone(digits)) return "Enter a valid Indian phone number";
  return "";
}
