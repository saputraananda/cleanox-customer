import fs from 'node:fs';
import path from 'node:path';
import express from 'express';

const INDEX_FILE = 'index.html';
// semua jalur kecuali /api dan /api/...
const NON_API_PATH = /^\/(?!api(\/|$)).*/;

// shortcut: tanpa Cache-Control panjang untuk aset ber-hash; tambahkan bila halaman terasa lambat.
export function serveFrontend(app, distDirectory) {
  if (!fs.existsSync(path.join(distDirectory, INDEX_FILE))) {
    console.warn(`Halaman tidak disajikan: ${INDEX_FILE} tidak ada di ${distDirectory} (jalankan npm run build).`);
    return;
  }

  app.use(express.static(distDirectory, { index: false }));
  app.get(NON_API_PATH, (request, response) => {
    response.set('Cache-Control', 'no-cache');
    response.sendFile(INDEX_FILE, { root: distDirectory });
  });
}
