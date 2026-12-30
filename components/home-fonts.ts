import localFont from "next/font/local";

// The Google fonts Shrikhand, Baloo 2 and Rozha One, English letters only. They are kept in the project,
// so publishing the site never depends on a download.
export const shrikhand = localFont({ src: "../app/fonts/shrikhand-latin.woff2", weight: "400", variable: "--font-paint", display: "swap" });

export const baloo = localFont({ src: "../app/fonts/baloo-2-latin.woff2", weight: "500 700", variable: "--font-baloo", display: "swap" });

export const rozha = localFont({ src: "../app/fonts/rozha-one-latin.woff2", weight: "400", variable: "--font-rozha", display: "swap" });
