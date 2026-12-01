import { ImageResponse } from "next/og";
import { AppMark } from "./app-mark";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// iOS rounds the corners itself, so the square is drawn full bleed.
export default function AppleIcon() {
  return new ImageResponse(<AppMark size={180} rounded={false} />, size);
}
