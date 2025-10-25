import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import Layout from "@/components/layout";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Health Integrity Shield - Multi-Agent Healthcare Fraud Detection",
  description: "Comprehensive healthcare fraud detection platform with multi-agent architecture, real-time processing, and global deployment capabilities.",
  keywords: ["Healthcare", "Fraud Detection", "AI", "Multi-Agent", "Compliance", "Health Integrity"],
  authors: [{ name: "Health Integrity Shield Team" }],
  icons: {
    icon: "/logo.svg",
  },
  openGraph: {
    title: "Health Integrity Shield",
    description: "Multi-agent healthcare fraud detection system with real-time processing and global deployment",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Health Integrity Shield",
    description: "Multi-agent healthcare fraud detection system",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <Layout>
          {children}
        </Layout>
        <Toaster />
      </body>
    </html>
  );
}
