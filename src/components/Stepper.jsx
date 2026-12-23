import { Check } from 'lucide-react';

/**
 * Stepper horizontal. Garis latar membentang dari pusat tahap pertama ke pusat tahap terakhir;
 * garis terisi berhenti di pusat tahap aktif. `current` bernomor mulai dari 1;
 * `current` lebih besar dari jumlah tahap berarti semua tahap selesai.
 * Tiap tahap: { label, time? }.
 */
export default function Stepper({ steps, current, theme }) {
  const count = steps.length;
  const trackWidth = 100 - 100 / count;
  const fillWidth = ((Math.min(current, count) - 1) / (count - 1)) * trackWidth;
  const labelClass = count <= 5 ? 'text-[11px] md:text-sm' : 'text-[10px] md:text-xs';

  return (
    <div className="relative pb-0.5">
      <div
        className="absolute h-[3px] rounded-sm"
        style={{ top: 11, left: `${50 / count}%`, width: `${trackWidth}%`, background: 'rgba(255, 255, 255, 0.2)' }}
      />
      <div
        className="absolute h-[3px] rounded-sm"
        style={{ top: 11, left: `${50 / count}%`, width: `${fillWidth}%`, background: theme.accent }}
      />
      <ol className="relative m-0 flex list-none p-0">
        {steps.map(({ label, time }, index) => {
          const number = index + 1;
          const isDone = number < current;
          const isCurrent = number === current;
          return (
            <li
              key={label}
              aria-current={isCurrent ? 'step' : undefined}
              className="flex flex-col items-center gap-2"
              style={{ width: `${100 / count}%` }}
            >
              {isDone && (
                <span
                  className="flex h-[26px] w-[26px] items-center justify-center rounded-full"
                  style={{ background: theme.accent }}
                >
                  <Check size={14} strokeWidth={3.2} color={theme.checkInk} aria-hidden="true" />
                </span>
              )}
              {isCurrent && (
                <span
                  className="flex h-[26px] w-[26px] items-center justify-center rounded-full bg-white"
                  style={{ boxShadow: `0 0 0 5px ${theme.currentRing}` }}
                >
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: theme.currentDot }} />
                </span>
              )}
              {!isDone && !isCurrent && (
                <span
                  className="box-border flex h-[26px] w-[26px] items-center justify-center rounded-full text-[11px] font-bold"
                  style={{
                    background: theme.upcomingFill,
                    border: '1.5px solid rgba(255, 255, 255, 0.28)',
                    color: theme.upcomingText,
                  }}
                >
                  {number}
                </span>
              )}
              <span
                className={`text-center ${labelClass}`}
                style={{
                  lineHeight: count > 5 ? 1.25 : undefined,
                  fontWeight: isCurrent ? 800 : isDone ? 600 : 500,
                  color: isDone || isCurrent ? '#FFFFFF' : theme.upcomingText,
                }}
              >
                {label}
              </span>
              {time && (
                <span className="-mt-1 text-center text-[10px] leading-tight md:text-[11px]" style={{ color: theme.secondaryText }}>
                  {time}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
