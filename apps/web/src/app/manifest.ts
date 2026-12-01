import type { MetadataRoute } from "next";

// Installable PWA (design §5.5). No service worker yet: offline is post-MVP (ADR 0016), and
// installing needs only the manifest on iOS and current Chrome.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Pocketbook",
    short_name: "Pocketbook",
    description: "Finanças pessoais com alegria.",
    lang: "pt-BR",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "any",
    background_color: "#f6f9fc",
    theme_color: "#f6f9fc",
    icons: [
      { src: "/pwa-icon/192", sizes: "192x192", type: "image/png" },
      { src: "/pwa-icon/512", sizes: "512x512", type: "image/png" },
      { src: "/pwa-icon/maskable", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
