import type { Metadata } from "next";
import { Toaster } from "sonner";
import "./globals.css";

export const metadata: Metadata = {
  title: "پنل مدیریت و کارتابل داروساز | AZ Drug Store",
  description: "داشبورد تخصصی مدیریت انبار FEFO، پایش تاریخ انقضا، تأیید نسخه‌ها و ثبت دارو با کلودفلر R2",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl" className="h-full dark">
      <body className="min-h-full flex flex-col bg-slate-950 text-slate-100 antialiased selection:bg-emerald-500 selection:text-white">
        <Toaster position="top-center" richColors closeButton theme="dark" />
        {children}
      </body>
    </html>
  );
}
