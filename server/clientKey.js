import net from 'node:net';

const UNKNOWN_CLIENT_KEY = 'unknown';
const IPV4_MAPPED_PATTERN = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i;

// Perluas alamat IPv6 menjadi 8 kelompok heksa (menangani "::" dan ekor IPv4).
function expandIpv6(address) {
  let text = address;
  const lastColonIndex = text.lastIndexOf(':');
  const tail = text.slice(lastColonIndex + 1);
  if (net.isIPv4(tail)) {
    const [first, second, third, fourth] = tail.split('.').map(Number);
    text = `${text.slice(0, lastColonIndex + 1)}${((first << 8) | second).toString(16)}:${((third << 8) | fourth).toString(16)}`;
  }
  const [head, rest] = text.split('::');
  const headGroups = head ? head.split(':') : [];
  if (rest === undefined) return headGroups;
  const restGroups = rest ? rest.split(':') : [];
  return [...headGroups, ...Array(8 - headGroups.length - restGroups.length).fill('0'), ...restGroups];
}

// Kunci pembatas per klien: IPv4 apa adanya; IPv6 per blok /64 (satu pengguna memegang seluruh blok itu).
export function deriveClientKey(ip) {
  if (typeof ip !== 'string') return UNKNOWN_CLIENT_KEY;
  let address = ip.split('%')[0].trim();
  const mapped = address.match(IPV4_MAPPED_PATTERN);
  if (mapped) address = mapped[1];

  if (net.isIPv4(address)) return address;
  if (!net.isIPv6(address)) return UNKNOWN_CLIENT_KEY;
  return `${expandIpv6(address).slice(0, 4).map((group) => group.toLowerCase().padStart(4, '0')).join(':')}/64`;
}
