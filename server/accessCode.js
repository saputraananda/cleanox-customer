import crypto from 'node:crypto';

const PHOTO_URL_LIFETIME_MS = 10 * 60 * 1000;

const hmacHex = (secret, text) => crypto.createHmac('sha256', secret).update(text).digest('hex');

const safeEqualText = (left, right) => {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  return leftBuffer.length === rightBuffer.length && crypto.timingSafeEqual(leftBuffer, rightBuffer);
};

export function deriveAccessCode(secret, nota) {
  const digest = crypto.createHmac('sha256', secret).update(`code:${nota}`).digest();
  return String(digest.readUInt32BE(0) % 10000).padStart(4, '0');
}

export function isValidAccessCode(secret, nota, input) {
  const candidate = String(input ?? '').trim();
  return /^\d{4}$/.test(candidate) && safeEqualText(deriveAccessCode(secret, nota), candidate);
}

// `route` ikut ditandatangani agar tanda tangan satu jenis foto tidak sah untuk jenis lain dengan kunci yang sama:
// 'takehome' (photoKey = nama tahap), 'homeservice' (photoKey = id foto), 'technician' (photoKey = id petugas)
const photoSignatureText = (route, nota, photoKey, expiresAt) => `photo:${route}:${nota}:${photoKey}:${expiresAt}`;

export function signPhotoUrl(secret, nota, photoKey, route = 'takehome', now = Date.now()) {
  const expiresAt = now + PHOTO_URL_LIFETIME_MS;
  const signature = hmacHex(secret, photoSignatureText(route, nota, photoKey, expiresAt));
  return `/api/photos/${route}/${encodeURIComponent(nota)}/${photoKey}?exp=${expiresAt}&sig=${signature}`;
}

export function verifyPhotoSignature(secret, nota, photoKey, expiresAt, signature, route = 'takehome', now = Date.now()) {
  if (!/^\d+$/.test(String(expiresAt)) || Number(expiresAt) < now) return false;
  return safeEqualText(hmacHex(secret, photoSignatureText(route, nota, photoKey, expiresAt)), String(signature ?? ''));
}
