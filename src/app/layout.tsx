import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CommandMenu } from "@/components/CommandMenu";
import { AIChatBot } from "@/components/AIChatBot";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "InterviewPulse AI 2.0 — Full-Stack Placement Learning & Voice Mock Interviews",
  description:
    "Beginner-friendly full-stack developer placement roadmap, bite-sized interactive lessons, ELARA AI companion, Excel lab, and voice mock interviews.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#f7f6fa] dark:bg-[#0d0b14] text-[#241f38] dark:text-[#f4f2fb] transition-colors">
        <Suspense fallback={<header className="h-16 border-b border-[#e6e1f2] bg-white" />}>
          <Navbar />
        </Suspense>
        <main className="flex-1 flex flex-col">{children}</main>
        <Footer />
        <CommandMenu />
        <AIChatBot />
      </body>
    </html>
  );
}
