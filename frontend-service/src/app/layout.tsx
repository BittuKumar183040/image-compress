import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "JPEG Compressor",
  description: "Compress JPEG images easily",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="">
        {children}
      </body>
    </html>
  );
}
