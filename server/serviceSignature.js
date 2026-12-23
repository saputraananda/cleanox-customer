import crypto from 'node:crypto';

const EMPTY_BODY_SHA256 = crypto.createHash('sha256').update('').digest('hex');

// String yang ditandatangani harus identik dengan buildCanonicalString di cleanox-app
// (api/shared/middleware/serviceAuth.middleware.js): METHOD, alamat, timestamp, hash isi, dipisah baris baru.
// `path` harus persis alamat yang diminta (sudah ter-encode); cleanox-app membandingkannya dengan req.originalUrl.
export function buildSignedPhotoRequest({ baseUrl, path, key, now = Date.now() }) {
  const timestamp = String(now);
  const signature = crypto
    .createHmac('sha256', key)
    .update(['GET', path, timestamp, EMPTY_BODY_SHA256].join('\n'))
    .digest('hex');
  return {
    url: `${baseUrl}${path}`,
    headers: {
      'x-service-key-id': 'current',
      'x-service-timestamp': timestamp,
      'x-content-sha256': EMPTY_BODY_SHA256,
      'x-service-signature': signature,
    },
  };
}
