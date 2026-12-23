import { Navigate, useParams } from 'react-router-dom';
import TrackingHero from '../components/TrackingHero.jsx';
import { ServiceSheet, TakeHomeSheet } from '../components/TrackingSheets.jsx';
import { loadTracking, normalizeNota } from '../api/trackingApi.js';
import { trackingThemes } from '../data/trackingThemes.js';
import { buildHeroView } from '../utils/trackingView.js';

export default function TrackingDetailPage() {
  const nota = normalizeNota(useParams().nota);
  const data = loadTracking(nota);
  // Hasil tidak ada atau sudah lewat masa simpan: minta pelanggan memasukkan kode lagi.
  if (!data) return <Navigate to={`/?trackingNo=${encodeURIComponent(nota)}`} replace />;

  const theme = trackingThemes[data.type];
  const Sheet = data.type === 'take_home' ? TakeHomeSheet : ServiceSheet;

  return (
    <div className="min-h-dvh" style={{ background: theme.sheetBackground }}>
      <TrackingHero order={buildHeroView(data)} theme={theme} />
      <div
        className="relative -mt-7 box-border rounded-t-[28px] px-5 pt-[22px] md:px-8 md:pt-8"
        style={{ background: theme.sheetBackground }}
      >
        <div className="mx-auto max-w-5xl">
          <Sheet data={data} theme={theme} />
        </div>
      </div>
    </div>
  );
}
