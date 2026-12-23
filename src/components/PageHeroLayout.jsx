import BrandLogo from './BrandLogo.jsx';
import mascot from '../assets/cleanox-mascot.webp';

// Kerangka halaman depan: header biru bermaskot, lalu konten (biasanya kartu form) yang menimpa dari bawah.
export default function PageHeroLayout({ title, subtitle, children }) {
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

          <h1 className="relative mt-[26px] text-4xl md:mt-8 font-extrabold leading-[1.1] text-white md:text-4xl">{title}</h1>
          <p className="relative mt-2 max-w-[196px] text-[15px] leading-normal text-[#CFE0F0] md:max-w-[220px] md:text-sm">
            {subtitle}
          </p>

          <img
            src={mascot}
            alt="Maskot kucing Cleanox membawa semprotan dan lap"
            className="absolute right-1.5 top-14 z-[3] h-auto w-[168px] md:right-6 md:top-20 md:w-32"
            style={{ filter: 'drop-shadow(0 12px 16px rgba(0, 0, 0, 0.3))' }}
          />
        </div>

        <div className="flex flex-1 flex-col md:px-8 md:pb-6 md:pt-8">
          {children}

          <p className="mt-auto pb-5 pt-8 text-center text-[11px] font-semibold tracking-[0.04em] text-cleanox-muted md:pb-0 md:pt-6">
            Cleanox · Total Care For Happy Life
          </p>
        </div>
      </div>
    </div>
  );
}
