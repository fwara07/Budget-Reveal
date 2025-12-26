import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ExtractionProvider } from "@/lib/context/ExtractionContext";
import { StatusProvider } from "@/lib/context/StatusContext";
import StatusBanner from "@/components/StatusBanner";
import { Analytics } from "@vercel/analytics/next";
import ThemeToggle from "@/components/ThemeToggle";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Budget Reveal",
  description:
    "Let AI find where you can save money. Upload your bank statements and get insights.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased dark:bg-black`}
      >
        <ExtractionProvider>
          <StatusProvider>
            {/* Add */}
            <StatusBanner />
            <div className="fixed top-4 right-4 z-50">
              <ThemeToggle />
            </div>
            <Analytics />
            {children}
          </StatusProvider>
        </ExtractionProvider>
      </body>
    </html>
  );
}
