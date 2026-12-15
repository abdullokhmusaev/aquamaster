import QRCode from "qrcode";

/** QR code rendered as SVG on the server at build time (0 KB client JS). */
export function QrCode({ value, label, className }: { value: string; label: string; className?: string }) {
  const qr = QRCode.create(value, { errorCorrectionLevel: "M" });
  const size = qr.modules.size;
  const margin = 2;
  let d = "";
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (qr.modules.get(x, y)) d += `M${x + margin} ${y + margin}h1v1h-1z`;
    }
  }
  const box = size + margin * 2;
  return (
    <svg viewBox={`0 0 ${box} ${box}`} role="img" aria-label={label} className={className} shapeRendering="crispEdges">
      <rect width={box} height={box} fill="#fff" />
      <path d={d} fill="#062b2d" />
    </svg>
  );
}
