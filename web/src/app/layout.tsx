import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Skynet Quant — Intelligence Platform",
  description: "Enterprise Sports Data Engineering, Dynamic Point-in-Time Elo & Machine Learning Analytics",
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="dark">
      <body className="min-h-screen bg-[#080C14] text-slate-100 antialiased selection:bg-cyan-500/20 selection:text-cyan-300">
        {children}
      </body>
    </html>
  );
}
