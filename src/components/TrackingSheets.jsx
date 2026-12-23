import { useState } from 'react';
import { BadgeCheck, CalendarDays, User } from 'lucide-react';
import PhotoThumb from './PhotoThumb.jsx';
import { formatQuantityNumber, formatScheduleLabel } from '../utils/trackingView.js';

// Foto teknisi; tanpa foto atau gagal dimuat → ikon orang.
function TechnicianAvatar({ photo, name }) {
  const [failedUrl, setFailedUrl] = useState(null);
  const hasPhoto = photo?.url && failedUrl !== photo.url;

  return (
    <span className="flex h-14 w-14 flex-none items-center justify-center overflow-hidden rounded-2xl border border-cleanox-line bg-slate-100">
      {hasPhoto ? (
        <img
          src={photo.url}
          alt={`Foto ${name}`}
          loading="lazy"
          onError={() => setFailedUrl(photo.url)}
          className="h-full w-full object-cover"
        />
      ) : (
        <User size={26} strokeWidth={1.8} color="#94A3B8" aria-hidden="true" />
      )}
    </span>
  );
}

function TechnicianCard({ technician, theme }) {
  return (
    <Card theme={theme} className="flex items-center gap-3 p-3">
      <TechnicianAvatar photo={technician.photo} name={technician.name} />
      <div className="min-w-0">
        <p className="m-0 truncate text-[15px] font-extrabold text-cleanox-ink">{technician.name}</p>
        <p className="m-0 mt-0.5 text-xs text-cleanox-muted">Teknisi Cleanox</p>
        {technician.code && <p className="m-0 text-xs text-cleanox-muted">ID: {technician.code}</p>}
        <span className="mt-1.5 inline-flex items-center gap-1 rounded-full border border-[#2E9E4F] bg-[#E8F6EC] px-2 py-0.5 text-[11px] font-bold text-[#2E9E4F]">
          <BadgeCheck size={13} strokeWidth={2.4} aria-hidden="true" />
          Terverifikasi
        </span>
      </div>
    </Card>
  );
}

function Card({ theme, children, className = '' }) {
  return (
    <div
      className={`box-border rounded-[20px] bg-white ${className}`}
      style={{ border: `1px solid ${theme.cardBorder}` }}
    >
      {children}
    </div>
  );
}

function SectionHeading({ title, aside }) {
  return (
    <div className="flex items-baseline justify-between">
      <h2 className="m-0 text-base font-extrabold text-cleanox-ink">{title}</h2>
      {aside && <span className="text-xs font-semibold text-cleanox-muted">{aside}</span>}
    </div>
  );
}

const formatQuantity = (item) => [formatQuantityNumber(item.quantity), item.unit].filter(Boolean).join(' ');

function PhotoGroup({ title, photos, label }) {
  return (
    <div className="mt-3">
      <p className="m-0 text-xs font-bold text-cleanox-muted">{title}</p>
      {photos.length === 0 ? (
        <p className="m-0 mt-1 text-xs text-cleanox-muted">Belum ada foto</p>
      ) : (
        <div className="mt-1.5 grid grid-cols-2 gap-2 md:grid-cols-3">
          {photos.map((photo, index) => (
            <PhotoThumb key={photo.url} url={photo.url} label={`${label} ${index + 1}`} />
          ))}
        </div>
      )}
    </div>
  );
}

export function ServiceSheet({ data, theme }) {
  return (
    <>
      <div className="md:grid md:grid-cols-2 md:items-start md:gap-5">
      <Card theme={theme} className="p-4">
        <p className="m-0 text-[11px] font-bold tracking-[0.08em] text-cleanox-muted">LAYANAN ANDA</p>
        {data.items.map((item, index) => (
          <div key={`${item.name}-${index}`} className="mt-1.5">
            <p className="m-0 text-lg font-extrabold text-cleanox-ink">
              {item.name}
              <span className="ml-2 text-sm font-semibold text-cleanox-muted">{formatQuantity(item)}</span>
            </p>
            <PhotoGroup title="Sebelum" photos={item.photos.before} label={`${item.name} sebelum`} />
            <PhotoGroup title="Sesudah" photos={item.photos.after} label={`${item.name} sesudah`} />
          </div>
        ))}
        <div className="mt-2.5 flex items-center gap-2 text-[13px] font-semibold text-slate-600">
          <CalendarDays size={16} strokeWidth={2} aria-hidden="true" />
          {formatScheduleLabel(data.scheduledAt)}
        </div>
      </Card>

      <div className="mt-5 md:mt-0">
        <SectionHeading title="Tim yang bertugas" aside={`${data.staff.length} petugas`} />
        <div className="mt-2.5 grid gap-3">
          {data.staff.map((technician) => (
            <TechnicianCard key={`${technician.name}-${technician.code}`} technician={technician} theme={theme} />
          ))}
        </div>
      </div>
      </div>

      <div className="pb-6" />
    </>
  );
}

const STATUS_BADGE_TONES = {
  done: { label: 'Selesai', background: '#E6F4D6', color: '#3E7D12' },
  inProgress: { label: 'Diproses', background: '#FEF3C7', color: '#92400E' },
};

function StatusBadge({ isDone }) {
  const tone = STATUS_BADGE_TONES[isDone ? 'done' : 'inProgress'];
  return (
    <span
      className="flex-none rounded-full px-3 py-1 text-xs font-bold"
      style={{ background: tone.background, color: tone.color }}
    >
      {tone.label}
    </span>
  );
}

export function TakeHomeSheet({ data, theme }) {
  const doneStageCount = data.stages.filter((stage) => stage.done).length;

  return (
    <>
      <SectionHeading title="Item cucian" aside={`${data.items.length} item`} />
      <Card theme={theme} className="mt-2.5 p-4 md:max-w-xl">
        {data.items.map((item, index) => (
          <div key={`${item.name}-${index}`} className={`flex gap-3 ${index > 0 ? 'mt-3' : ''}`}>
            <span className="w-1 flex-none rounded-full bg-[#3E9B5F]" aria-hidden="true" />
            <div className="flex min-w-0 flex-1 items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="m-0 text-base font-extrabold text-cleanox-ink">{item.name}</p>
                <p className="m-0 mt-0.5 text-sm text-cleanox-muted">{formatQuantity(item)}</p>
              </div>
              <StatusBadge isDone={data.completed} />
            </div>
          </div>
        ))}

        <p className="m-0 mt-3 text-xs text-cleanox-muted">
          {data.completed ? 'Semua tahap selesai' : `${doneStageCount} dari ${data.stages.length} tahap selesai`}
        </p>

        {data.units.length > 1 && (
          <ul className="m-0 mt-3 list-none p-0">
            {data.units.map((unit) => {
              const current = unit.stages.filter((stage) => stage.done).at(-1);
              return (
                <li key={unit.name} className="mt-1 flex justify-between gap-3 text-sm">
                  <span className="text-cleanox-ink">{unit.name}</span>
                  <span className="flex-none text-cleanox-muted">{current?.label ?? 'Menunggu diambil'}</span>
                </li>
              );
            })}
          </ul>
        )}

        <p className="m-0 mt-4 text-xs font-bold text-cleanox-muted">Foto saat diterima</p>
        <div className="mt-2 w-28">
          <PhotoThumb url={data.receivedPhoto?.url} label="saat diterima" />
        </div>
      </Card>
      <div className="pb-6" />
    </>
  );
}
