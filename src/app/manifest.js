/** Web app manifest (served at /manifest.webmanifest by Next.js). */
export default function manifest() {
  return {
    name: "Brief Lensing",
    short_name: "Brief Lensing",
    description:
      "Turn vague client requests into clear, evidence-checked project briefs.",
    start_url: "/",
    display: "standalone",
    background_color: "#F5F4EE",
    theme_color: "#1E4D3B",
    icons: [
      {
        src: "/brief-lensing-logo.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
