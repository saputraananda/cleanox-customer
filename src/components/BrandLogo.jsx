import logoLight from '../assets/cleanox-logo-light.png';

// Logo transparan versi latar gelap (navy menjadi putih, hijau tetap).
export default function BrandLogo({ height }) {
  return (
    <img
      src={logoLight}
      alt="Cleanox Total Care For Happy Life"
      style={{ display: 'block', height, width: 'auto' }}
    />
  );
}
