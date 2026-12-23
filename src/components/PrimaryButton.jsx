import { ArrowRight } from 'lucide-react';

export default function PrimaryButton({ children, disabled }) {
  return (
    <button
      type="submit"
      disabled={disabled}
      className="mt-5 flex h-[54px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-2xl border-0 text-base font-extrabold text-white"
      style={{
        background: 'linear-gradient(180deg, #134A7C 0%, #0B2F52 100%)',
        boxShadow: '0 10px 20px -10px rgba(11, 47, 82, 0.7)',
        fontFamily: 'inherit',
      }}
    >
      {children}
      <ArrowRight size={18} strokeWidth={2.4} aria-hidden="true" />
    </button>
  );
}
