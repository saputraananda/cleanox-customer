import { useEffect, useState } from 'react';
import BrandLogo from './BrandLogo.jsx';
import { loginSlides } from '../data/loginSlides.js';

const SLIDE_INTERVAL_MS = 5000;

// Kartu gambar di sisi kiri login (hanya desktop): slideshow crossfade.
export default function LoginHeroCard() {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = setInterval(() => setCurrentSlide((slide) => (slide + 1) % loginSlides.length), SLIDE_INTERVAL_MS);
    return () => clearInterval(timer);
  }, []);

  const slide = loginSlides[currentSlide];

  return (
    <div
      className="relative hidden flex-1 select-none overflow-hidden rounded-3xl lg:block"
      style={{ background: 'linear-gradient(165deg, #10426F 0%, #0B2F52 52%, #071F38 100%)' }}
    >
      {loginSlides.map((item, index) => (
        <img
          key={item.title}
          src={item.image}
          alt=""
          loading="lazy"
          decoding="async"
          draggable={false}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-[1200ms] ${
            index === currentSlide ? 'opacity-100' : 'opacity-0'
          }`}
        />
      ))}
      <div className="absolute inset-0 bg-gradient-to-t from-cleanox-navy-deep via-cleanox-navy-deep/25 to-cleanox-navy-deep/30" />

      <div className="absolute left-8 top-8">
        <BrandLogo height={44} />
      </div>

      <div className="absolute inset-x-8 bottom-8">
        <div className="flex gap-4">
          <span className="w-1 flex-none rounded-full bg-cleanox-lime" />
          <div>
            <h2 className="m-0 text-3xl font-extrabold leading-tight text-white">{slide.title}</h2>
            <p className="m-0 mt-2 max-w-md text-sm leading-relaxed text-[#CFE0F0]">{slide.caption}</p>
          </div>
        </div>
        <div className="mt-6 flex items-center gap-2">
          {loginSlides.map((item, index) => (
            <button
              key={item.title}
              type="button"
              onClick={() => setCurrentSlide(index)}
              aria-label={`Slide ${index + 1}`}
              className={`h-1 cursor-pointer rounded-full border-0 p-0 transition-all duration-300 ${
                index === currentSlide ? 'w-8 bg-white' : 'w-2 bg-white/40'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
