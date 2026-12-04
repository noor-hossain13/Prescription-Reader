import type { Metadata, Viewport } from "next";
import { Inter, Geist_Mono, Plus_Jakarta_Sans } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { ThemeProvider } from "@/components/theme-provider";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const display = Plus_Jakarta_Sans({
  variable: "--font-display",
  subsets: ["latin"],
});

const bangla = localFont({
  src: "../fonts/NotoSansBengali-var.ttf",
  variable: "--font-bangla",
  display: "swap",
});

const handwriting = localFont({
  src: "../fonts/Caveat-Bold.ttf",
  variable: "--font-hand",
  display: "swap",
});

export const metadata: Metadata = {
  title: "OshudhScan — Prescription Decoder & Medicine Safety Net",
  description:
    "Snap a handwritten prescription. AI reads it (vision OCR), maps brands to generics, flags interactions & duplicates, explains dosage in simple Bangla with voice, and routes the order to a stocking pharmacy nearby.",
  keywords: [
    "prescription OCR",
    "Bangladesh pharmacy",
    "drug interactions",
    "generic substitution",
    "SDG 3.8",
  ],
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F8FAFC" },
    { media: "(prefers-color-scheme: dark)", color: "#080B14" },
  ],
};

// Applied before first paint so the correct theme is on screen immediately —
// no flash of the wrong theme on reload (requirement 8.8).
const themeInit = `(function(){try{var t=localStorage.getItem("oshudh.theme");if(t!=="light"&&t!=="dark"&&t!=="system")t="system";var d=t==="dark"||(t==="system"&&window.matchMedia("(prefers-color-scheme: dark)").matches);var c=document.documentElement.classList;d?c.add("dark"):c.remove("dark");document.documentElement.style.colorScheme=d?"dark":"light";}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
      </head>
      <body
        className={`${inter.variable} ${geistMono.variable} ${display.variable} ${bangla.variable} ${handwriting.variable} antialiased bg-background text-foreground`}
      >
        <ThemeProvider>{children}</ThemeProvider>
        <Toaster />
      </body>
    </html>
  );
}
