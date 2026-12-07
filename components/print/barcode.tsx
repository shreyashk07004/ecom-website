/** Code 39 barcode rendered as SVG (scannable by most handheld scanners). */
const CODE39: Record<string, string> = {
  "0": "nnnwwnwnn", "1": "wnnwnnnnw", "2": "nnwwnnnnw", "3": "wnwwnnnnn", "4": "nnnwwnnnw", "5": "wnnwwnnnn", "6": "nnwwwnnnn", "7": "nnnwnnwnw", "8": "wnnwnnwnn", "9": "nnwwnnwnn",
  A: "wnnnnwnnw", B: "nnwnnwnnw", C: "wnwnnwnnn", D: "nnnnwwnnw", E: "wnnnwwnnn", F: "nnwnwwnnn", G: "nnnnnwwnw", H: "wnnnnwwnn", I: "nnwnnwwnn", J: "nnnnwwwnn",
  K: "wnnnnnnww", L: "nnwnnnnww", M: "wnwnnnnwn", N: "nnnnwnnww", O: "wnnnwnnwn", P: "nnwnwnnwn", Q: "nnnnnnwww", R: "wnnnnnwwn", S: "nnwnnnwwn", T: "nnnnwnwwn",
  U: "wwnnnnnnw", V: "nwwnnnnnw", W: "wwwnnnnnn", X: "nwnnwnnnw", Y: "wwnnwnnnn", Z: "nwwnwnnnn", "-": "nwnnnnwnw", ".": "wwnnnnwnn", " ": "nwwnnnwnn", "*": "nwnnwnwnn",
};

export function Barcode({ value, height = 48, className }: { value: string; height?: number; className?: string }) {
  const text = `*${value.toUpperCase().replace(/[^0-9A-Z\-. ]/g, "")}*`;
  const bars: { x: number; w: number }[] = [];
  let x = 0;
  const N = 2, W = 5;
  for (const ch of text) {
    const pat = CODE39[ch];
    for (let i = 0; i < 9; i++) {
      const w = pat[i] === "w" ? W : N;
      if (i % 2 === 0) bars.push({ x, w });
      x += w;
    }
    x += N; // inter-character gap
  }
  return (
    <svg viewBox={`0 0 ${x} ${height}`} className={className} preserveAspectRatio="none" role="img" aria-label={`Barcode ${value}`}>
      <rect width={x} height={height} fill="#fff" />
      {bars.map((b, i) => (
        <rect key={i} x={b.x} width={b.w} height={height} fill="#000" />
      ))}
    </svg>
  );
}
