import type { MetadataRoute } from "next";
import en from "@/i18n/messages/en";

// Lets Android "Add to Home screen" use the right name, icon and colours.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "myweddingday",
    short_name: "myweddingday",
    description: en.landing.heroText,
    start_url: "/",
    display: "standalone",
    background_color: "#fffaf7",
    theme_color: "#fffaf7",
    icons: [{ src: "/icon.png", sizes: "512x512", type: "image/png", purpose: "any" }],
  };
}
