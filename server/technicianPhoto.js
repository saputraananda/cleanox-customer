const AVATAR_PATH_PATTERN = /^\/assets\/avatars\/[A-Za-z0-9._-]+$/;

// Hanya path foto profil yang boleh diambil dari host foto; menolak "..", "//", URL penuh, query.
export const isSafeAvatarPath = (path) => typeof path === 'string' && AVATAR_PATH_PATTERN.test(path) && !path.includes('..');
