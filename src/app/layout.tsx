import type { Metadata } from "next";
import { Hanken_Grotesk, Newsreader } from "next/font/google";
import "./globals.css";

// Next.js downloads these fonts during the build and serves them from our own
// site, so visitors' browsers never contact Google. globals.css uses them.
const newsreader = Newsreader({
  subsets: ["latin"],
  axes: ["opsz"], // Adjusts the letter shapes to the text size.
  variable: "--font-newsreader",
});

const hankenGrotesk = Hanken_Grotesk({
  subsets: ["latin"],
  variable: "--font-hanken-grotesk",
});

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
    <html
      lang="en"
      className={`${newsreader.variable} ${hankenGrotesk.variable}`}
    >
      <body className="min-h-dvh font-sans antialiased">{children}</body>
    </html>
  );
}
