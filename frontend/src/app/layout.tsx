import type { Metadata } from "next";
import "maplibre-gl/dist/maplibre-gl.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "NUSA-PANGAN | Pusat Kendali Spasio-Temporal & Optimasi Distribusi Pangan 38 Provinsi",
  description: "Platform Intelijen Graf Spasio-Temporal & Mesin Preskriptif Operasi Pasar Pangan Nasional",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="w-screen h-screen overflow-hidden bg-obsidian-950 text-slate-100 font-sans antialiased select-none">
        {children}
      </body>
    </html>
  );
}

