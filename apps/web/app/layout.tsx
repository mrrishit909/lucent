import type { Metadata, Viewport } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "LUCENT", description: "LUCENT: interactive optical systems and light design laboratory. All data is synthetic." };
export const viewport: Viewport = { themeColor: "#FBFBF7", width: "device-width", initialScale: 1 };
export default function Root({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
