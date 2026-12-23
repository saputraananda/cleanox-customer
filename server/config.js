import 'dotenv/config';

const REQUIRED_VARIABLES = [
  'DB_HOST', 'DB_PORT', 'DB_USER', 'DB_PASS', 'DB_NAME',
  'ALORA_DB_HOST', 'ALORA_DB_PORT', 'ALORA_DB_USER', 'ALORA_DB_PASS', 'ALORA_DB_NAME',
  'TRACKING_CODE_SECRET', 'TAKEHOME_PHOTO_SOURCE_URL', 'CLEANOX_PHOTO_SERVICE_KEY_CURRENT',
];
// sama dengan batas di cleanox-app: kunci yang lebih pendek ditolak di sana (503)
const MIN_PHOTO_SERVICE_KEY_LENGTH = 32;
const DEFAULT_TECHNICIAN_PHOTO_BASE_URL = 'https://api.waschenalora.com';
const stripTrailingSlashes = (url) => url.replace(/\/+$/, '');

export function normalizeNota(value) {
  return String(value ?? '').trim().toUpperCase().slice(0, 40);
}

export function isNotaAllowed(config, nota) {
  return config.testNotas.length === 0 || config.testNotas.includes(nota);
}

export function loadConfig(environment = process.env) {
  const missing = REQUIRED_VARIABLES.filter((name) => !String(environment[name] ?? '').trim());
  if (missing.length) throw new Error(`Variabel .env belum diisi: ${missing.join(', ')}`);

  const photoServiceKey = environment.CLEANOX_PHOTO_SERVICE_KEY_CURRENT.trim();
  if (photoServiceKey.length < MIN_PHOTO_SERVICE_KEY_LENGTH) {
    throw new Error(`CLEANOX_PHOTO_SERVICE_KEY_CURRENT minimal ${MIN_PHOTO_SERVICE_KEY_LENGTH} karakter.`);
  }

  // kosong = semua nota boleh dibuka; terisi = hanya nota itu (peluncuran bertahap)
  const testNotas = String(environment.TEST_NOTAS ?? '').split(',').map(normalizeNota).filter(Boolean);

  // jumlah proxy tepercaya di depan server (0 = tidak ada); menentukan cara IP pengunjung dibaca
  const trustProxyHops = String(environment.TRUST_PROXY_HOPS ?? '').trim() === '' ? 0 : Number(environment.TRUST_PROXY_HOPS);
  if (!Number.isInteger(trustProxyHops) || trustProxyHops < 0) throw new Error('TRUST_PROXY_HOPS harus bilangan bulat ≥ 0.');

  return {
    port: Number(environment.PORT) || 8201,
    trustProxyHops,
    database: {
      host: environment.DB_HOST,
      port: Number(environment.DB_PORT),
      user: environment.DB_USER,
      password: environment.DB_PASS,
      database: environment.DB_NAME,
    },
    // database Alora (data karyawan): koneksi hanya-baca kedua
    aloraDatabase: {
      host: environment.ALORA_DB_HOST,
      port: Number(environment.ALORA_DB_PORT),
      user: environment.ALORA_DB_USER,
      password: environment.ALORA_DB_PASS,
      database: environment.ALORA_DB_NAME,
    },
    codeSecret: environment.TRACKING_CODE_SECRET,
    testNotas,
    // alamat dasar cleanox-app; foto diminta ke /api/internal/photos/* dengan tanda tangan layanan
    takehomePhotoSourceUrl: stripTrailingSlashes(environment.TAKEHOME_PHOTO_SOURCE_URL),
    photoServiceKey,
    technicianPhotoBaseUrl: stripTrailingSlashes(environment.TECHNICIAN_PHOTO_BASE_URL || DEFAULT_TECHNICIAN_PHOTO_BASE_URL),
  };
}
