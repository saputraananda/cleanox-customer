// Pembungkus polos: lebar mengikuti jendela; tiap halaman mengatur tata letak respons sendiri.
export default function AppShell({ children }) {
  return <div className="min-h-dvh overflow-x-hidden bg-cleanox-sheet text-cleanox-ink">{children}</div>;
}
