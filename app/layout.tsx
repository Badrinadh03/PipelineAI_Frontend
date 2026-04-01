import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Airflow Debugger — AI Pipeline Monitor",
  description: "AI-powered Airflow pipeline failure diagnosis",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
