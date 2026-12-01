import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Campusly — Student Records",
  description: "A beautifully organized student records workspace.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
