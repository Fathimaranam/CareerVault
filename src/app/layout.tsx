import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "CareerVault",
    template: "%s | CareerVault",
  },
  description:
    "Career management and resume optimization for students and early-career job seekers.",
};

// The root layout wraps every page in the application.
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-dvh font-sans antialiased">{children}</body>
    </html>
  );
}
