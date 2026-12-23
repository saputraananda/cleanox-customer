// Browser modern menandai asal permintaan: <img> halaman sendiri = dest "image" + site "same-origin";
// alamat yang dibuka langsung di tab baru = dest "document". Header yang tidak ada (browser lama, curl) diizinkan:
// klien non-browser bisa menulis header sendiri, jadi menolaknya hanya merusak foto di browser lama.
export function isImageRequestAllowed(headers) {
  const fetchDestination = headers['sec-fetch-dest'];
  const fetchSite = headers['sec-fetch-site'];
  return (fetchDestination === undefined || fetchDestination === 'image')
    && (fetchSite === undefined || fetchSite === 'same-origin');
}
