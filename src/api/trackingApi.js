const STORAGE_PREFIX = 'cleanox-customer:';
// lebih pendek dari umur URL foto (10 menit) agar foto tidak kedaluwarsa pada halaman yang masih tersimpan
const STORED_TRACKING_LIFETIME_MS = 8 * 60 * 1000;

const ERROR_MESSAGE_BY_STATUS = {
  400: 'Kode harus 4 digit angka.',
  403: 'Nota atau kode salah. Periksa kembali.',
  404: 'Nota tidak ditemukan. Periksa kembali nomor nota Anda.',
  429: 'Terlalu banyak percobaan. Silakan coba kembali dalam beberapa menit.',
};

export function normalizeNota(value) {
  return value.trim().toUpperCase();
}

export async function fetchTracking(nota, code) {
  let response;
  try {
    response = await fetch(`/api/tracking/${encodeURIComponent(nota)}?code=${encodeURIComponent(code)}`);
  } catch {
    throw new Error('Gagal memuat data. Coba lagi.');
  }
  if (!response.ok) throw new Error(ERROR_MESSAGE_BY_STATUS[response.status] ?? 'Gagal memuat data. Coba lagi.');
  return (await response.json()).data;
}

// Kode pelacakan sengaja tidak disimpan; hanya hasil pelacakan, selama tab terbuka.
export function saveTracking(data) {
  try {
    sessionStorage.setItem(`${STORAGE_PREFIX}${data.nota}`, JSON.stringify({ data, savedAt: Date.now() }));
  } catch {
    /* penyimpanan sesi tidak tersedia: halaman detail akan meminta kode lagi */
  }
}

export function loadTracking(nota) {
  try {
    const stored = JSON.parse(sessionStorage.getItem(`${STORAGE_PREFIX}${nota}`));
    return stored && Date.now() - stored.savedAt < STORED_TRACKING_LIFETIME_MS ? stored.data : null;
  } catch {
    return null;
  }
}
