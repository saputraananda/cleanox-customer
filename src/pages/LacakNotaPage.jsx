import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import PageHeroLayout from '../components/PageHeroLayout.jsx';
import PrimaryButton from '../components/PrimaryButton.jsx';
import { INPUT_CLASS } from '../components/formStyles.js';
import { fetchTracking, normalizeNota, saveTracking } from '../api/trackingApi.js';

export default function LacakNotaPage() {
  const navigate = useNavigate();
  // Nomor nota dari alamat (domain/NOMOR_NOTA): bila ada, pelanggan hanya mengisi kode.
  const { nota: lockedNota } = useParams();
  const [typedNota, setTypedNota] = useState('');
  const nota = lockedNota ?? typedNota;
  const [kode, setKode] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!nota.trim()) return setError('Nomor nota wajib diisi');
    if (!/^\d{4}$/.test(kode)) return setError('Kode pelacakan harus 4 digit angka');
    setError('');
    setIsLoading(true);
    try {
      const data = await fetchTracking(normalizeNota(nota), kode);
      saveTracking(data);
      navigate(`/lacak/${encodeURIComponent(data.nota)}`);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <PageHeroLayout title="Lacak Nota" subtitle="Pantau layanan Anda, dari awal hingga selesai.">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="relative z-[2] mx-4 -mt-[92px] box-border rounded-3xl border border-cleanox-line bg-white px-5 pb-5 pt-6 shadow-[0_18px_40px_-16px_rgba(11,47,82,0.35)] md:mx-0 md:mt-0 md:max-w-none md:rounded-none md:border-0 md:p-0 md:shadow-none"
      >
        <label htmlFor="nomor-nota" className="mb-2 block text-[13px] font-bold text-cleanox-ink">
          Nomor Nota
        </label>
        {lockedNota ? (
          <p id="nomor-nota" className="m-0 break-all text-lg font-extrabold tracking-[0.02em] text-cleanox-ink">
            {normalizeNota(lockedNota)}
          </p>
        ) : (
          <input
            id="nomor-nota"
            type="text"
            value={typedNota}
            onChange={(event) => setTypedNota(event.target.value)}
            autoComplete="off"
            autoCapitalize="characters"
            className={`${INPUT_CLASS} tracking-[0.02em] font-bold`}
          />
        )}

        <label htmlFor="kode-pelacakan" className="mb-2 mt-[18px] block text-[13px] font-bold text-cleanox-ink">
          Kode pelacakan
        </label>
        <input
          id="kode-pelacakan"
          type="text"
          inputMode="numeric"
          maxLength={4}
          value={kode}
          onChange={(event) => setKode(event.target.value.replace(/\D/g, ''))}
          placeholder="Masukkan kode 4 digit"
          autoComplete="off"
          aria-describedby="kode-petunjuk"
          className={`${INPUT_CLASS} font-semibold`}
        />
        <p id="kode-petunjuk" className="m-0 mt-2 text-xs text-cleanox-muted">
          Kode terdiri dari 4 digit angka.
        </p>

        {error && (
          <p role="alert" className="m-0 mt-3 text-[13px] font-semibold text-[#B42318]">
            {error}
          </p>
        )}

        <PrimaryButton disabled={isLoading}>{isLoading ? 'Memuat...' : 'Lacak'}</PrimaryButton>
      </form>

      <div className="mx-5 mt-[22px] flex items-start gap-3 md:mx-0 md:mt-6">
        <span className="flex h-9 w-9 flex-none items-center justify-center rounded-xl bg-[#E6F4D6]">
          <MessageCircle size={18} strokeWidth={2} color="#3E7D12" aria-hidden="true" />
        </span>
        <div>
          <p className="m-0 text-[13px] font-bold leading-snug text-cleanox-ink">
            Jika kode hilang, silakan minta admin untuk mengirimkan ulang.
          </p>
        </div>
      </div>
    </PageHeroLayout>
  );
}
