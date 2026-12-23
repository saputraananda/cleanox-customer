const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const WEEKDAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const WALL_CLOCK = /^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})/;

// Tanggal dari server adalah jam dinding WIB berupa string; tidak diubah lewat Date lokal agar tidak bergeser.
function splitWallClock(text) {
  const match = WALL_CLOCK.exec(text ?? '');
  if (!match) return null;
  const [, year, month, day, hour, minute] = match;
  return { year: +year, month: +month, day: +day, time: `${hour}.${minute}` };
}

export function formatShortDateTime(text) {
  const parts = splitWallClock(text);
  return parts ? `${parts.day} ${MONTHS[parts.month - 1]} ${parts.time}` : '';
}

export function formatLongDateTime(text) {
  const parts = splitWallClock(text);
  return parts ? `${parts.day} ${MONTHS[parts.month - 1]} ${parts.year}, ${parts.time} WIB` : '';
}

export function formatScheduleLabel(text) {
  const parts = splitWallClock(text);
  if (!parts) return '';
  const weekday = WEEKDAYS[new Date(Date.UTC(parts.year, parts.month - 1, parts.day)).getUTCDay()];
  return `${weekday}, ${parts.day} ${MONTHS[parts.month - 1]} ${parts.year} · ${parts.time}`;
}

// 1.00 -> "1", 2.40 -> "2,4": desimal hanya bila ada pecahan, koma Indonesia.
export function formatQuantityNumber(value) {
  const number = Number(value);
  if (value === null || value === undefined || value === '' || Number.isNaN(number)) return '';
  return String(Number(number.toFixed(2))).replace('.', ',');
}

const HERO_COPY = {
  home_service: {
    doneTitle: 'Layanan selesai',
    progressTitle: 'Layanan sedang berjalan',
  },
  take_home: {
    doneTitle: 'Barang sudah diterima',
    progressTitle: 'Barang sedang diproses',
  },
};

// Mengubah data API menjadi isi hero. `currentStep` > jumlah tahap berarti seluruh tahap selesai.
export function buildHeroView(data) {
  const copy = HERO_COPY[data.type];
  const steps = data.stages.map((stage) => ({
    label: stage.planned ? `${stage.label} (jadwal)` : stage.label,
    time: formatShortDateTime(stage.at),
  }));
  const firstPendingIndex = data.stages.findIndex((stage) => !stage.done);
  const currentStep = data.completed || firstPendingIndex === -1 ? steps.length + 1 : firstPendingIndex + 1;
  const finishedAt = data.stages.at(-1)?.at ?? null;

  return {
    nota: data.nota,
    title: data.completed ? copy.doneTitle : copy.progressTitle,
    subtitle: data.completed ? 'Terima kasih telah mempercayakan ke Cleanox.' : 'Pantau perkembangan layanan Anda di sini.',
    steps,
    currentStep,
    finishedLabel: data.completed && finishedAt ? formatLongDateTime(finishedAt) : null,
  };
}
