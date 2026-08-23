import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { App } from 'antd';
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
  title: "Spiels Guide - Customer Service Scripts",
  description: "A comprehensive guide for customer service spiels and scripts",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <App>{children}</App>
      </body>
    </html>
  );
}
