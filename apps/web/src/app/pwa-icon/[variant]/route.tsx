import { ImageResponse } from "next/og";
import { AppMark } from "../../app-mark";

const VARIANTS = {
  "192": { size: 192, inset: 0 },
  "512": { size: 512, inset: 0 },
  // Maskable: full bleed, drawing inside the 80% safe zone.
  maskable: { size: 512, inset: 0.1 },
} as const;

export const dynamic = "force-static";
export function generateStaticParams() {
  return Object.keys(VARIANTS).map((variant) => ({ variant }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ variant: string }> }) {
  const { variant } = await params;
  const spec = VARIANTS[variant as keyof typeof VARIANTS];
  if (!spec) return new Response("Not found", { status: 404 });
  return new ImageResponse(
    <AppMark size={spec.size} inset={spec.inset} rounded={variant !== "maskable"} />,
    { width: spec.size, height: spec.size },
  );
}
