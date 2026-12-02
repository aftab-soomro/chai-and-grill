import { IMAGE_HOSTS } from "./lib/constants.js";

/** @type {import("next").NextConfig} */
const nextConfig = {
  images: {
    // Remote hosts that next/image is allowed to optimise.
    // Images from any other https host are still shown, just without optimisation
    // (see components/FoodImage.js).
    remotePatterns: IMAGE_HOSTS.map((hostname) => ({ protocol: "https", hostname })),
  },
  poweredByHeader: false,
};

export default nextConfig;
