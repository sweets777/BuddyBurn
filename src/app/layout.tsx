import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BuddyBurn",
  description: "每日飲食運動與寵物養成",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-Hant">
      <body>{children}</body>
    </html>
  );
}
