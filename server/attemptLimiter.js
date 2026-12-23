// shortcut: penghitung di memori proses, hilang saat server restart; untuk produksi pakai penyimpanan bersama (mis. Redis).
// Pembatas IP memakai `recordFailure` untuk menghitung setiap permintaan, bukan hanya yang gagal.
export function createAttemptLimiter({ maxFailures = 5, windowMs = 15 * 60 * 1000 } = {}) {
  const failuresByKey = new Map();

  // Kunci tanpa catatan yang masih berlaku dihapus agar memori tidak tumbuh tanpa batas.
  const recentFailures = (key, now) => {
    const recent = (failuresByKey.get(key) ?? []).filter((time) => now - time < windowMs);
    if (recent.length) failuresByKey.set(key, recent);
    else failuresByKey.delete(key);
    return recent;
  };

  return {
    isBlocked: (key, now = Date.now()) => recentFailures(key, now).length >= maxFailures,
    recordFailure(key, now = Date.now()) {
      const recent = recentFailures(key, now);
      recent.push(now);
      failuresByKey.set(key, recent);
    },
    reset: (key) => failuresByKey.delete(key),
  };
}
