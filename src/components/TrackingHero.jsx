import { Link } from 'react-router-dom';
import { ChevronLeft, Clock } from 'lucide-react';
import BrandLogo from './BrandLogo.jsx';
import Stepper from './Stepper.jsx';
import mascot from '../assets/cleanox-mascot.webp';

// `order` berasal dari buildHeroView (src/utils/trackingView.js).
export default function TrackingHero({ order, theme }) {
  const stepCount = order.steps.length;

  return (
    <div
      className="relative box-border overflow-hidden px-5 pb-[72px] pt-4 md:px-8 md:pb-24 md:pt-6"
      style={{ background: theme.heroGradient }}
    >
      <div
        className="absolute -right-20 -top-[70px] h-60 w-60 rounded-full"
        style={{ background: theme.heroCircleTint }}
      />
      <div className="absolute -bottom-[60px] -left-[100px] h-[220px] w-[220px] rounded-full bg-white/5" />

      <div className="relative mx-auto max-w-5xl">
      <div className="relative flex items-center justify-between">
        <Link
          to="/lacak"
          aria-label="Kembali ke Lacak Nota"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-white/[0.14]"
        >
          <ChevronLeft size={20} strokeWidth={2.2} color="#FFFFFF" aria-hidden="true" />
        </Link>
        <span className="text-base font-bold text-white">Detail layanan</span>
        <span className="rounded-full bg-white/[0.14] px-3 py-1.5 text-xs font-bold text-white">#{order.nota}</span>
      </div>

      <div className="relative mt-[18px] flex items-center justify-end">
        <BrandLogo height={38} />
      </div>

      <h1 className="relative mt-3.5 max-w-[232px] text-[28px] font-extrabold leading-[1.2] text-white md:max-w-xl md:text-4xl">
        {order.title}
      </h1>
      <p
        className="relative mt-2 max-w-[232px] text-sm leading-normal md:max-w-md md:text-base"
        style={{ color: theme.secondaryText }}
      >
        {order.subtitle}
      </p>

      <img
        src={mascot}
        alt="Maskot kucing Cleanox"
        className="absolute right-2 top-[112px] h-auto w-28 md:right-28 md:top-12 md:w-32"
        style={{ filter: 'drop-shadow(0 10px 12px rgba(0, 0, 0, 0.3))' }}
      />

      {theme.showStepCounter && (
        <p
          className="relative mt-[22px] text-xs font-bold tracking-[0.04em]"
          style={{ color: theme.secondaryText }}
        >
          Langkah {Math.min(order.currentStep, stepCount)} dari {stepCount}
        </p>
      )}
      <div className={`relative ${theme.showStepCounter ? 'mt-3' : 'mt-6'}`}>
        <Stepper steps={order.steps} current={order.currentStep} theme={theme} />
      </div>

      {order.finishedLabel && (
        <div
          className="relative mt-[22px] box-border flex items-center gap-3 rounded-[18px] px-4 py-3.5 md:max-w-md"
          style={{ background: theme.estimateBackground, border: `1px solid ${theme.estimateBorder}` }}
        >
          <span
            className="flex h-10 w-10 items-center justify-center rounded-xl"
            style={{ background: theme.estimateIconBackground }}
          >
            <Clock size={20} strokeWidth={2} color={theme.accentText} aria-hidden="true" />
          </span>
          <div>
            <p className="m-0 text-xs font-medium" style={{ color: theme.secondaryText }}>
              Selesai pada
            </p>
            <p className="m-0 mt-0.5 text-lg font-extrabold leading-[1.1] text-white">{order.finishedLabel}</p>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}
