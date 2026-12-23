import express from 'express';
import { normalizeNota } from './config.js';
import { isValidAccessCode, verifyPhotoSignature } from './accessCode.js';
import { RECEIVED_PHOTO_STAGE, findReceivedPhotoFile, mapHomeService, mapTakeHome } from './trackingMapper.js';
import { isSafeAvatarPath } from './technicianPhoto.js';
import { deriveClientKey } from './clientKey.js';
import { buildSignedPhotoRequest } from './serviceSignature.js';
import { isImageRequestAllowed } from './imageRequestGuard.js';

const PHOTO_FETCH_TIMEOUT_MS = 15000;
// Nota tidak ada, di luar allowlist, dan kode salah dijawab sama agar nota yang valid tidak bisa disisir.
const GENERIC_FAILURE_MESSAGE = 'Nota atau kode salah.';
const RATE_LIMIT_MESSAGE = 'Terlalu banyak percobaan.';
const PHOTO_NOT_FOUND_MESSAGE = 'Foto tidak ditemukan.';

// Mengambil gambar dari sumber foto lalu meneruskannya; semua kegagalan menjadi 404 seragam.
async function proxyPhotoFromSource(response, sourceUrl, requestHeaders = {}) {
  const upstream = await fetch(sourceUrl, { headers: requestHeaders, signal: AbortSignal.timeout(PHOTO_FETCH_TIMEOUT_MS) });
  const contentType = upstream.headers.get('content-type') ?? '';
  if (!upstream.ok || !contentType.startsWith('image/')) {
    return response.status(404).json({ message: PHOTO_NOT_FOUND_MESSAGE });
  }
  response.set({ 'Content-Type': contentType, 'Cache-Control': 'private, max-age=300' });
  return response.send(Buffer.from(await upstream.arrayBuffer()));
}

export function createTrackingRoutes({ config, repository, limiter, ipLimiter }) {
  const router = express.Router();
  router.use((request, response, next) => {
    response.set('Cache-Control', 'no-store');
    next();
  });

  // Foto hanya untuk <img> halaman sendiri; dibuka langsung di tab baru dijawab sama dengan foto tidak ada.
  router.use('/photos', (request, response, next) => {
    if (isImageRequestAllowed(request.headers)) return next();
    return response.status(404).json({ message: PHOTO_NOT_FOUND_MESSAGE });
  });

  // Foto Take Home dan Home Service diambil dari cleanox-app lewat rute internal bertanda tangan layanan.
  const proxySignedPhoto = (response, internalFolder, photoFile) => {
    const { url, headers } = buildSignedPhotoRequest({
      baseUrl: config.takehomePhotoSourceUrl,
      path: `/api/internal/photos/${internalFolder}/${encodeURIComponent(photoFile)}`,
      key: config.photoServiceKey,
    });
    return proxyPhotoFromSource(response, url, headers);
  };

  const buildTrackingData = async (transaction) => {
    const items = await repository.findItems(transaction.id);
    if (transaction.service_mode === 'take_home') {
      const progress = await repository.findTakehomeProgress(transaction.id);
      return mapTakeHome({ transaction, items, progress, codeSecret: config.codeSecret });
    }
    const [assignments, itemPhotos] = await Promise.all([
      repository.findActiveAssignments(transaction.id),
      repository.findItemPhotos(transaction.id),
    ]);
    const technicianProfiles = await repository.findTechnicianProfiles([...new Set(assignments.map((row) => row.employee_id))]);
    return mapHomeService({ transaction, items, assignments, itemPhotos, technicianProfiles, codeSecret: config.codeSecret });
  };

  router.get('/tracking/:nota', async (request, response) => {
    try {
      const nota = normalizeNota(request.params.nota);
      const clientKey = deriveClientKey(request.ip);

      // Batas per klien: setiap permintaan dihitung, termasuk untuk nota yang tidak ada.
      if (ipLimiter.isBlocked(clientKey)) return response.status(429).json({ message: RATE_LIMIT_MESSAGE });
      ipLimiter.recordFailure(clientKey);

      const code = String(request.query.code ?? '').trim();
      if (!/^\d{4}$/.test(code)) return response.status(400).json({ message: 'Kode harus 4 digit angka.' });

      const limiterKey = `${clientKey}|${nota}`;
      if (limiter.isBlocked(limiterKey)) return response.status(429).json({ message: RATE_LIMIT_MESSAGE });

      const transaction = config.testNotas.includes(nota) ? await repository.findTransaction(nota) : null;
      if (!transaction || !isValidAccessCode(config.codeSecret, nota, code)) {
        limiter.recordFailure(limiterKey);
        return response.status(403).json({ message: GENERIC_FAILURE_MESSAGE });
      }

      limiter.reset(limiterKey);
      return response.json({ data: await buildTrackingData(transaction) });
    } catch (error) {
      console.error('tracking gagal:', error.message);
      return response.status(500).json({ message: 'Terjadi kesalahan.' });
    }
  });

  router.get('/photos/takehome/:nota/:stage', async (request, response) => {
    try {
      const nota = normalizeNota(request.params.nota);
      const { stage } = request.params;
      const { exp, sig } = request.query;
      if (!config.testNotas.includes(nota) || stage !== RECEIVED_PHOTO_STAGE || !verifyPhotoSignature(config.codeSecret, nota, stage, exp, sig, 'takehome')) {
        return response.status(404).json({ message: PHOTO_NOT_FOUND_MESSAGE });
      }

      const transaction = await repository.findTransaction(nota);
      const progress = transaction && await repository.findTakehomeProgress(transaction.id);
      const photoFile = progress && findReceivedPhotoFile(progress);
      if (!photoFile) return response.status(404).json({ message: PHOTO_NOT_FOUND_MESSAGE });

      return await proxySignedPhoto(response, 'takehome', photoFile);
    } catch (error) {
      console.error('foto gagal:', error.message);
      return response.status(404).json({ message: PHOTO_NOT_FOUND_MESSAGE });
    }
  });

  router.get('/photos/homeservice/:nota/:photoId', async (request, response) => {
    try {
      const nota = normalizeNota(request.params.nota);
      const { photoId } = request.params;
      const { exp, sig } = request.query;
      if (!config.testNotas.includes(nota) || !/^\d+$/.test(photoId) || !verifyPhotoSignature(config.codeSecret, nota, photoId, exp, sig, 'homeservice')) {
        return response.status(404).json({ message: PHOTO_NOT_FOUND_MESSAGE });
      }

      const transaction = await repository.findTransaction(nota);
      const photoFile = transaction && await repository.findPhotoFile(transaction.id, photoId);
      if (!photoFile) return response.status(404).json({ message: PHOTO_NOT_FOUND_MESSAGE });

      return await proxySignedPhoto(response, 'task-evidence', photoFile);
    } catch (error) {
      console.error('foto gagal:', error.message);
      return response.status(404).json({ message: PHOTO_NOT_FOUND_MESSAGE });
    }
  });

  router.get('/photos/technician/:nota/:employeeId', async (request, response) => {
    try {
      const nota = normalizeNota(request.params.nota);
      const { employeeId } = request.params;
      const { exp, sig } = request.query;
      if (!config.testNotas.includes(nota) || !/^\d+$/.test(employeeId) || !verifyPhotoSignature(config.codeSecret, nota, employeeId, exp, sig, 'technician')) {
        return response.status(404).json({ message: PHOTO_NOT_FOUND_MESSAGE });
      }

      const transaction = await repository.findTransaction(nota);
      const avatarPath = transaction && await repository.findTechnicianPhotoPath(transaction.id, employeeId);
      if (!isSafeAvatarPath(avatarPath)) return response.status(404).json({ message: PHOTO_NOT_FOUND_MESSAGE });

      return await proxyPhotoFromSource(response, `${config.technicianPhotoBaseUrl}${avatarPath}`);
    } catch (error) {
      console.error('foto gagal:', error.message);
      return response.status(404).json({ message: PHOTO_NOT_FOUND_MESSAGE });
    }
  });

  return router;
}
