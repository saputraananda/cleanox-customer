import { useEffect, useState } from 'react';
import { ImageOff, X } from 'lucide-react';

function PhotoViewer({ url, label, onClose }) {
  useEffect(() => {
    const closeOnEscape = (event) => event.key === 'Escape' && onClose();
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Foto ${label}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
      onClick={onClose}
    >
      <button
        type="button"
        aria-label="Tutup foto"
        onClick={onClose}
        className="absolute right-4 top-4 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border-0 bg-white/20"
      >
        <X size={22} color="#FFFFFF" aria-hidden="true" />
      </button>
      <img src={url} alt={`Foto ${label}`} className="max-h-full max-w-full rounded-lg object-contain" />
    </div>
  );
}

export default function PhotoThumb({ url, label }) {
  const [failedUrl, setFailedUrl] = useState(null);
  const [isViewerOpen, setIsViewerOpen] = useState(false);

  if (!url || failedUrl === url) {
    return (
      <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-1.5 rounded-xl bg-slate-100 text-xs font-semibold text-cleanox-muted">
        <ImageOff size={20} aria-hidden="true" />
        Foto belum tersedia
      </div>
    );
  }

  return (
    <>
      <button
        type="button"
        aria-label={`Perbesar foto ${label}`}
        onClick={() => setIsViewerOpen(true)}
        className="block aspect-[4/3] w-full cursor-pointer overflow-hidden rounded-xl border-0 bg-slate-100 p-0"
      >
        <img
          src={url}
          alt={`Foto ${label}`}
          loading="lazy"
          onError={() => setFailedUrl(url)}
          className="h-full w-full object-cover"
        />
      </button>
      {isViewerOpen && <PhotoViewer url={url} label={label} onClose={() => setIsViewerOpen(false)} />}
    </>
  );
}
