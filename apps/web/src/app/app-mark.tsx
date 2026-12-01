// The app mark (design §5.3): a doodle notebook in a rounded square, no letters. Rendered to PNG
// by next/og, which needs sRGB colors: these are the OKLCH design tokens converted.
const PRIMARY = "#2253cf"; // --primary oklch(0.49 0.2 264)
const PAPER = "#f8fafd"; // --primary-foreground
const LINE = "#e4edfe"; // --accent

/** `inset` shrinks the drawing for maskable icons, whose edges may be cropped into a circle. */
export function AppMark({
  size,
  inset = 0,
  rounded = true,
}: {
  size: number;
  inset?: number;
  rounded?: boolean;
}) {
  const scale = 1 - inset * 2;
  return (
    <div
      style={{
        width: size,
        height: size,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: PRIMARY,
        borderRadius: rounded ? size * 0.22 : 0,
      }}
    >
      <svg width={size * 0.62 * scale} height={size * 0.62 * scale} viewBox="0 0 64 64" fill="none">
        <title>Pocketbook</title>
        <rect x="14" y="6" width="40" height="52" rx="6" fill={PAPER} />
        <rect x="24" y="18" width="22" height="4" rx="2" fill={LINE} />
        <rect x="24" y="28" width="22" height="4" rx="2" fill={LINE} />
        <rect x="24" y="38" width="14" height="4" rx="2" fill={LINE} />
        {[14, 26, 38, 50].map((y) => (
          <rect
            key={y}
            x="8"
            y={y - 2}
            width="12"
            height="5"
            rx="2.5"
            fill={PAPER}
            stroke={PRIMARY}
            strokeWidth="2"
          />
        ))}
      </svg>
    </div>
  );
}
