// Semua query SELECT saja; dijalankan lewat database.runSelect.
const INACTIVE_ASSIGNMENT_STATUSES = "('Rejected','Replaced','Cancelled')";

// `database` = database transaksi; `aloraDatabase` = database Alora (data karyawan). Keduanya hanya-baca.
export function createTrackingRepository(database, aloraDatabase) {
  return {
    async findTransaction(nota) {
      const rows = await database.runSelect(
        `SELECT id, transaction_no, service_mode, status, service_date, waktu_jalan_menit
           FROM tr_transactions WHERE transaction_no = ? LIMIT 1`,
        [nota],
      );
      return rows[0] ?? null;
    },

    findItems: (transactionId) => database.runSelect(
      `SELECT i.id, s.name AS service_name, i.qty, i.unit_label
         FROM tr_transaction_items i
         JOIN mst_services s ON s.id = i.service_id
        WHERE i.transaction_id = ? ORDER BY i.id`,
      [transactionId],
    ),

    findActiveAssignments: (transactionId) => database.runSelect(
      `SELECT employee_id, employee_name, assigned_at, arrival_at, started_at, completed_at
         FROM tr_worker_assignments
        WHERE transaction_id = ? AND assignment_status NOT IN ${INACTIVE_ASSIGNMENT_STATUSES}
        ORDER BY id`,
      [transactionId],
    ),

    async findTechnicianProfiles(employeeIds) {
      if (employeeIds.length === 0) return [];
      return aloraDatabase.runSelect(
        `SELECT employee_id, employee_code, profile_path
           FROM mst_employee WHERE employee_id IN (${employeeIds.map(() => '?').join(',')})`,
        employeeIds,
      );
    },

    // hanya petugas yang bertugas di nota ini yang fotonya boleh diambil
    async findTechnicianPhotoPath(transactionId, employeeId) {
      const assigned = await database.runSelect(
        `SELECT 1 AS assigned FROM tr_worker_assignments
          WHERE transaction_id = ? AND employee_id = ? AND assignment_status NOT IN ${INACTIVE_ASSIGNMENT_STATUSES} LIMIT 1`,
        [transactionId, employeeId],
      );
      if (assigned.length === 0) return null;
      const profiles = await aloraDatabase.runSelect('SELECT profile_path FROM mst_employee WHERE employee_id = ? LIMIT 1', [employeeId]);
      return profiles[0]?.profile_path ?? null;
    },

    // tanpa nama berkas: ke browser hanya id foto (lewat URL bertanda tangan)
    findItemPhotos: (transactionId) => database.runSelect(
      `SELECT p.id, p.transaction_item_id, p.kind
         FROM tr_worker_assignment_photos p
         JOIN tr_worker_assignments a ON a.id = p.assignment_id
        WHERE a.transaction_id = ? AND a.assignment_status NOT IN ${INACTIVE_ASSIGNMENT_STATUSES}
          AND p.photo_file IS NOT NULL AND p.photo_file <> ''
        ORDER BY p.sort_order, p.id`,
      [transactionId],
    ),

    // syarat transaction_id mencegah mengambil foto milik nota lain
    async findPhotoFile(transactionId, photoId) {
      const rows = await database.runSelect(
        `SELECT p.photo_file
           FROM tr_worker_assignment_photos p
           JOIN tr_worker_assignments a ON a.id = p.assignment_id
          WHERE p.id = ? AND a.transaction_id = ? AND a.assignment_status NOT IN ${INACTIVE_ASSIGNMENT_STATUSES}
          LIMIT 1`,
        [photoId, transactionId],
      );
      return rows[0]?.photo_file ?? null;
    },

    async findTakehomeProgress(transactionId) {
      // kolom *_by (nama petugas) sengaja tidak dibaca
      return database.runSelect(
        `SELECT transaction_item_id, unit_no, diambil_at, dicuci_at, packing_at, pengantaran_at, diambil_photo_file
           FROM tr_takehome_progress WHERE transaction_id = ? ORDER BY transaction_item_id, unit_no`,
        [transactionId],
      );
    },
  };
}
