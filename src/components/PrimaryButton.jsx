import { ArrowRight } from 'lucide-react';

export default function PrimaryButton({ children, disabled }) {
  return (
    <button
      type="submit"
      disabled={disabled}
      className="mt-5 flex h-12 w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl border-0 bg-cleanox-navy text-[15px] font-bold text-white"
      style={{ fontFamily: 'inherit' }}
    >
      {children}
      <ArrowRight size={18} strokeWidth={2.4} aria-hidden="true" />
    </button>
  );
}
