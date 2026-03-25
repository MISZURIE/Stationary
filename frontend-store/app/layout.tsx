import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Stationery Shop — ร้านเครื่องเขียนออนไลน์",
  description: "ร้านเครื่องเขียนออนไลน์ที่รวมทุกแบรนด์ชั้นนำ Pilot, Faber-Castell, LAMY, Moleskine ส่งฟรีเมื่อซื้อครบ ฿500",
  keywords: ["เครื่องเขียน", "ปากกา", "สมุด", "stationery", "office supplies"],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th" className="h-full antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Noto+Sans+Thai:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="min-h-full flex flex-col" style={{ fontFamily: "'Inter', 'Noto Sans Thai', sans-serif" }}>
        {children}
      </body>
    </html>
  );
}
