import type { Metadata, Viewport } from "next";
import "./globals.css";
import { PreferencesProvider } from "@/components/PreferencesProvider";
import { ServiceWorkerRegistrar } from "@/components/ServiceWorkerRegistrar";

export const metadata: Metadata = {
  title: "HomeExpense — Family Household & Daily Milk Ledger",
  description:
    "Clear, accessible personal finance ledger for Basic Needs, Entertainment, Daily Milk tracking, and PDF statements.",
  appleWebApp: {
    capable: true,
    title: "HomeExpense",
    statusBarStyle: "default",
  },
  icons: {
    icon: [
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icon-192.png", sizes: "192x192", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#0f766e",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen font-sans selection:bg-indigo-500/25">
        <ServiceWorkerRegistrar />
        <PreferencesProvider>{children}</PreferencesProvider>
      </body>
    </html>
  );
}
