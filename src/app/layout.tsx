import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "VaultSearch",
  description: "Permission-aware enterprise knowledge search",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} overflow-x-hidden`}>
      <body className="flex min-h-screen flex-col">
        <Header />
        <div className="relative flex-1">{children}</div>
        <Footer />
      </body>
    </html>
  );
}
