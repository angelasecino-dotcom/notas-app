import type { Metadata } from "next";
import { Suspense } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import { RegistrarServiceWorker } from "@/components/RegistrarServiceWorker";
import { MenuUsuario } from "@/components/MenuUsuario";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Notas App",
  description: "App de notas creada con Next.js",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <RegistrarServiceWorker />
        <div className="mx-auto w-full max-w-5xl">
          <nav className="flex flex-wrap items-center gap-4 px-4 py-4 md:px-8">
            <Link href="/">Inicio</Link>
            <Link href="/about">Acerca de</Link>
            <Link href="/notas">Notas</Link>
            <Suspense fallback={null}>
              <MenuUsuario />
            </Suspense>
          </nav>
          {children}
        </div>
      </body>
    </html>
  );
}
