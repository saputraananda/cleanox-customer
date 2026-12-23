import { useState } from 'react';
import { Eye, EyeOff, Lock, User } from 'lucide-react';
import GoogleLogo from '../components/GoogleLogo.jsx';
import LoginHeroCard from '../components/LoginHeroCard.jsx';
import PrimaryButton from '../components/PrimaryButton.jsx';
import { INPUT_CLASS } from '../components/formStyles.js';
import mascot from '../assets/cleanox-mascot.webp';

const NOT_AVAILABLE_NOTICE = 'Fitur ini akan segera tersedia.';
const LABEL_CLASS = 'mb-2 block text-sm font-semibold text-cleanox-ink';
const FIELD_ICON_CLASS = 'pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-cleanox-muted';
const GOOGLE_BUTTON_CLASS =
  'flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-[1.5px] border-[#D5DEE9] bg-white text-[15px] font-semibold text-cleanox-ink';
const MASCOT_SHADOW = { filter: 'drop-shadow(0 12px 16px rgba(0, 0, 0, 0.3))' };

// Tampilan saja: isian dan tombol tidak dikirim ke mana pun dan tidak disimpan.
export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [notice, setNotice] = useState('');

  const showNotAvailableNotice = () => setNotice(NOT_AVAILABLE_NOTICE);

  const handleSubmit = (event) => {
    event.preventDefault();
    showNotAvailableNotice();
  };

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-cleanox-sheet px-4 pb-28 pt-8 lg:pb-8">
      <div className="flex w-full max-w-[1200px] items-stretch justify-center gap-8">
        <LoginHeroCard />

        <div className="w-full max-w-[430px] rounded-3xl bg-white shadow-[0_18px_40px_-16px_rgba(11,47,82,0.35)]">
          <div className="relative flex min-h-[112px] flex-col justify-center rounded-t-3xl bg-cleanox-navy px-7 py-7">
            <div className="relative pr-2">
              <h1 className="m-0 whitespace-nowrap text-[26px] font-extrabold leading-[1.15] text-white">Welcome to Cleanox</h1>
              <p className="m-0 mt-2 text-sm text-[#CFE0F0]">Total Care For Happy Life</p>
            </div>
            <img
              src={mascot}
              alt="Maskot kucing Cleanox membawa semprotan dan lap"
              className="absolute -bottom-[52px] -right-[15px] z-10 h-auto w-32"
            />
          </div>

          <div className="relative mt-1 border-t-2 border-dashed border-[#C9D5E3]">
            <span className="absolute -left-2 -top-[9px] h-4 w-4 rounded-full bg-cleanox-sheet" />
            <span className="absolute -right-2 -top-[9px] h-4 w-4 rounded-full bg-cleanox-sheet" />
          </div>

          <div className="px-7 pb-8 pt-7">
            <form onSubmit={handleSubmit} noValidate>
              <label htmlFor="username" className={LABEL_CLASS}>
                Username atau Email
              </label>
              <div className="relative">
                <User size={18} aria-hidden="true" className={FIELD_ICON_CLASS} />
                <input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  placeholder="Masukkan username"
                  autoComplete="username"
                  className={`${INPUT_CLASS} pl-11`}
                />
              </div>

              <label htmlFor="password" className={`${LABEL_CLASS} mt-5`}>
                Password
              </label>
              <div className="relative">
                <Lock size={18} aria-hidden="true" className={FIELD_ICON_CLASS} />
                <input
                  id="password"
                  type={isPasswordVisible ? 'text' : 'password'}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Masukkan password"
                  autoComplete="current-password"
                  className={`${INPUT_CLASS} pl-11 pr-12`}
                />
                <button
                  type="button"
                  onClick={() => setIsPasswordVisible((visible) => !visible)}
                  aria-label={isPasswordVisible ? 'Sembunyikan password' : 'Tampilkan password'}
                  className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center border-0 bg-transparent text-cleanox-muted"
                >
                  {isPasswordVisible ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
                </button>
              </div>

              {notice && (
                <p role="status" className="m-0 mt-3 text-[13px] font-semibold text-cleanox-navy">
                  {notice}
                </p>
              )}

              <PrimaryButton>Masuk</PrimaryButton>
            </form>

            <div className="my-6 flex items-center gap-3">
              <span className="h-px flex-1 bg-cleanox-line" />
              <span className="text-[11px] font-bold tracking-[0.08em] text-cleanox-muted">ATAU</span>
              <span className="h-px flex-1 bg-cleanox-line" />
            </div>

            <button
              type="button"
              onClick={showNotAvailableNotice}
              className={GOOGLE_BUTTON_CLASS}
            >
              <GoogleLogo />
              Masuk dengan Google
            </button>
          </div>
        </div>
      </div>

      <p className="m-0 mt-6 text-center text-[11px] text-cleanox-muted">
        © {new Date().getFullYear()} PT Waschen Alora Indonesia. All rights reserved.
      </p>

      <div className="pointer-events-none fixed bottom-4 right-4 z-50 flex items-center gap-3 sm:bottom-6 sm:right-6" aria-hidden="true">
        <div className="hidden rounded-full border border-cleanox-line bg-white px-3.5 py-1.5 text-[11px] font-bold text-cleanox-navy shadow-lg sm:block">
          Hai, selamat datang di Cleanox!
        </div>
        <img src={mascot} alt="" className="h-16 w-auto sm:h-24" style={MASCOT_SHADOW} />
      </div>
    </div>
  );
}
