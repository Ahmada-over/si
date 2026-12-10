import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { frFR } from "@clerk/localizations";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SI SaaS",
  description: "Application SaaS",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <ClerkProvider
      localization={frFR}
      appearance={{
        variables: {
          colorBackground: "#0a0a0a",
        },
      }}
    >
      <html lang="fr" className={`${inter.variable} h-full antialiased`}>
        <body className="min-h-full flex flex-col bg-[#0a0a0a] text-white">
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}
