import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { Toaster } from "sonner";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
});



export const metadata: Metadata = {
  title: "MoneyLens | Personal Finance Insights",
  description: "Understand your spending and make clearer financial decisions with MoneyLens.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body
        className={`${plusJakarta.variable}`}
      >
        {children}
        <Toaster
          position="top-center"
          toastOptions={{
            className: "max-w-[calc(100vw-2rem)]",
          }}
        />
      </body>
    </html>
  );
}
