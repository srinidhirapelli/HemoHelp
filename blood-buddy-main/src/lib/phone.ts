export function indianMobileDigits(value: string) {
  return value.replace(/\D/g, "").slice(0, 10);
}

export function isValidIndianMobile(value: string) {
  return /^[6-9]\d{9}$/.test(indianMobileDigits(value));
}
