import { signPhotoUrl } from './accessCode.js';

export const TAKEHOME_STAGES = [
  { key: 'diambil', label: 'Diambil' },
  { key: 'dicuci', label: 'Dicuci' },
  { key: 'packing', label: 'Packing' },
  { key: 'pengantaran', label: 'Pengantaran' },
];

// Satu-satunya foto Take Home yang ditampilkan ke pelanggan: foto saat barang diambil/diterima.
export const RECEIVED_PHOTO_STAGE = 'diambil';

const DEFAULT_TRAVEL_MINUTES = 40;
const WIB_DATE_TIME = /^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2}):(\d{2})/;

// Tanggal dihitung sebagai jam dinding WIB (string) agar tidak bergeser zona waktu.
const toWallClockMs = (text) => {
  const match = WIB_DATE_TIME.exec(String(text ?? ''));
  return match ? Date.UTC(+match[1], +match[2] - 1, +match[3], +match[4], +match[5], +match[6]) : null;
};
const formatWallClock = (ms) => new Date(ms).toISOString().slice(0, 19).replace('T', ' ');

const earliest = (values) => values.filter(Boolean).sort()[0] ?? null;
const latest = (values) => values.filter(Boolean).sort().at(-1) ?? null;

// Satu kartu per petugas (urutan penugasan pertama). path foto tidak dikembalikan, hanya URL bertanda tangan.
const mapStaff = ({ assignments, technicianProfiles, transactionNo, codeSecret }) => {
  const profileById = new Map(technicianProfiles.map((profile) => [profile.employee_id, profile]));
  const firstAssignmentById = new Map();
  assignments.forEach((row) => firstAssignmentById.has(row.employee_id) || firstAssignmentById.set(row.employee_id, row));

  return [...firstAssignmentById.values()].map(({ employee_id: employeeId, employee_name: name }) => {
    const profile = profileById.get(employeeId);
    return {
      name,
      code: profile?.employee_code ?? null,
      photo: profile?.profile_path ? { url: signPhotoUrl(codeSecret, transactionNo, String(employeeId), 'technician') } : null,
    };
  });
};

export function mapHomeService({ transaction, items, assignments, itemPhotos, technicianProfiles, codeSecret }) {
  const travelMinutes = transaction.waktu_jalan_menit ?? DEFAULT_TRAVEL_MINUTES;
  const departureMs = toWallClockMs(transaction.service_date) - travelMinutes * 60 * 1000;
  const completedAt = latest(assignments.map((row) => row.completed_at));

  const stages = [
    { label: 'Dikonfirmasi', at: earliest(assignments.map((row) => row.assigned_at)) },
    { label: 'Berangkat', at: formatWallClock(departureMs), planned: true },
    { label: 'Tiba', at: earliest(assignments.map((row) => row.arrival_at)) },
    { label: 'Dikerjakan', at: earliest(assignments.map((row) => row.started_at)) },
    { label: 'Selesai', at: completedAt },
  ].map((stage) => ({ ...stage, done: Boolean(stage.at) }));

  const photosFor = (itemId, kind) => itemPhotos
    .filter((row) => row.transaction_item_id === itemId && row.kind === kind)
    .map((row) => ({ url: signPhotoUrl(codeSecret, transaction.transaction_no, String(row.id), 'homeservice') }));

  return {
    type: 'home_service',
    nota: transaction.transaction_no,
    completed: transaction.status === 'Completed',
    scheduledAt: transaction.service_date,
    stages,
    items: items.map((item) => ({
      name: item.service_name,
      quantity: item.qty,
      unit: item.unit_label,
      photos: { before: photosFor(item.id, 'before'), after: photosFor(item.id, 'after') },
    })),
    staff: mapStaff({ assignments, technicianProfiles, transactionNo: transaction.transaction_no, codeSecret }),
  };
}

// Qty 3 pasang sepatu = 3 unit. Aturan sama dengan cleanox-app (posTakehomeUnits.js).
const countItemUnits = ({ qty, unit_label: unitLabel }) => {
  const quantity = Number(qty);
  const isMeasured = /meter|^m2$|m²/i.test(String(unitLabel ?? '').trim());
  return isMeasured || !Number.isInteger(quantity) || quantity < 1 ? 1 : Math.min(quantity, 200);
};

const toStages = (progress) => TAKEHOME_STAGES.map(({ key, label }) => ({
  key,
  label,
  at: progress?.[`${key}_at`] ?? null,
  done: Boolean(progress?.[`${key}_at`]),
}));

export function findReceivedPhotoFile(progressRows) {
  const column = `${RECEIVED_PHOTO_STAGE}_photo_file`;
  return progressRows.find((row) => row[column])?.[column] ?? null;
}

export function mapTakeHome({ transaction, items, progress: progressRows, codeSecret }) {
  const progressByUnit = new Map(progressRows.map((row) => [`${row.transaction_item_id}-${row.unit_no}`, row]));
  // Nota lama: satu baris progres untuk seluruh nota (transaction_item_id = 0).
  const wholeNote = progressRows.find((row) => Number(row.transaction_item_id) === 0);
  const units = wholeNote ? [{ name: 'Semua item', stages: toStages(wholeNote) }] : items.flatMap((item) => {
    const unitCount = countItemUnits(item);
    return Array.from({ length: unitCount }, (_, index) => ({
      name: unitCount > 1 ? `${item.service_name} (${index + 1} dari ${unitCount})` : item.service_name,
      stages: toStages(progressByUnit.get(`${item.id}-${index + 1}`)),
    }));
  });

  // Tahap nota baru selesai bila semua unit sudah melewatinya.
  const stages = toStages(null).map((stage, index) => {
    const done = units.length > 0 && units.every((unit) => unit.stages[index].done);
    return { ...stage, done, at: done ? latest(units.map((unit) => unit.stages[index].at)) : null };
  });

  return {
    type: 'take_home',
    nota: transaction.transaction_no,
    completed: stages.every((stage) => stage.done),
    stages,
    units,
    receivedPhoto: findReceivedPhotoFile(progressRows)
      ? { url: signPhotoUrl(codeSecret, transaction.transaction_no, RECEIVED_PHOTO_STAGE) }
      : null,
    items: items.map((item) => ({ name: item.service_name, quantity: item.qty, unit: item.unit_label })),
  };
}
