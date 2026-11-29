export function telHref(raw: string) {
  const compact = raw.trim().replace(/[\s().-]/g, "");
  if (!/^\+?\d{9,15}$/.test(compact)) return "";
  return `tel:${compact}`;
}

export function orderPhone(bookPhone: string, defaultPhone: string) {
  return bookPhone.trim() || defaultPhone.trim();
}

export function displayPrice(value: string) {
  const price = value.trim();
  if (!price) return "";
  if (/^\d{1,7}(?:[.,]\d{1,2})?$/.test(price)) return `₪${price}`;
  return price.slice(0, 40);
}
