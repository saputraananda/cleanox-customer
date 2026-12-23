import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, MessageCircle } from 'lucide-react';
import BrandLogo from '../components/BrandLogo.jsx';
import mascot from '../assets/cleanox-mascot.webp';
import { fetchTracking, normalizeNota, saveTracking } from '../api/trackingApi.js';

const INPUT_CLASS =
  'box-border h-[52px] w-full rounded-[14px] border-[1.5px] border-[#D5DEE9] bg-[#F8FAFC] px-4 text-base text-cleanox-ink';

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
    <div className="relative flex min-h-dvh flex-col md:items-center md:justify-center md:p-6">
      <div className="contents md:relative md:block md:w-full md:max-w-md md:overflow-hidden md:rounded-3xl md:bg-white md:shadow-[0_18px_40px_-16px_rgba(11,47,82,0.35)]">
        <div
          className="relative box-border flex flex-col overflow-hidden px-5 pb-[132px] pt-[22px] md:px-8 md:pb-8"
          style={{ background: 'linear-gradient(165deg, #10426F 0%, #0B2F52 52%, #071F38 100%)' }}
        >
          <div className="absolute -right-[70px] -top-[60px] h-60 w-60 rounded-full bg-[rgba(124,194,58,0.14)]" />
          <div className="absolute -bottom-10 -left-[90px] h-[220px] w-[220px] rounded-full bg-white/5" />

          <div className="relative flex items-center justify-between">
            <BrandLogo height={52} />
          </div>

          <h1 className="relative mt-[26px] text-4xl md:mt-8 font-extrabold leading-[1.1] text-white md:text-4xl">Lacak Nota</h1>
          <p className="relative mt-2 max-w-[196px] text-[15px] leading-normal text-[#CFE0F0] md:max-w-[220px] md:text-sm">
            Pantau layanan Anda, dari awal hingga selesai.
          </p>

          <img
            src={mascot}
            alt="Maskot kucing Cleanox membawa semprotan dan lap"
            className="absolute right-1.5 top-14 z-[3] h-auto w-[168px] md:right-6 md:top-20 md:w-32"
            style={{ filter: 'drop-shadow(0 12px 16px rgba(0, 0, 0, 0.3))' }}
          />
        </div>

        <div className="flex flex-1 flex-col md:px-8 md:pb-6 md:pt-8">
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

            <button
              type="submit"
              disabled={isLoading}
              className="mt-5 flex h-[54px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-2xl border-0 text-base font-extrabold text-white"
              style={{
                background: 'linear-gradient(180deg, #134A7C 0%, #0B2F52 100%)',
                boxShadow: '0 10px 20px -10px rgba(11, 47, 82, 0.7)',
                fontFamily: 'inherit',
              }}
            >
              {isLoading ? 'Memuat...' : 'Lacak'}
              <ArrowRight size={18} strokeWidth={2.4} aria-hidden="true" />
            </button>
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

          <p className="mt-auto pb-5 pt-8 text-center text-[11px] font-semibold tracking-[0.04em] text-cleanox-muted md:pb-0 md:pt-6">
            Cleanox · Total Care For Happy Life
          </p>
        </div>
      </div>
    </div>
  );
}
