import logo from '../assets/cleanox-logo.webp';

// Logo berwarna (teks navy): paling jelas di latar terang; di latar navy bagian navy-nya menyatu dengan latar.
export default function BrandLogo({ height }) {
  return (
    <img
      src={logo}
      alt="Cleanox Total Care For Happy Life"
      style={{ display: 'block', height, width: 'auto' }}
    />
  );
}
