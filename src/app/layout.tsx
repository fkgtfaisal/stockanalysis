import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import GlobalSidebar from "@/components/GlobalSidebar";
import { PriceProvider } from "@/context/PriceContext";
import { AlertProvider } from "@/context/AlertContext";
import { fetchAllStocksData } from "@/lib/actions";

export const metadata: Metadata = {
  title: "تحليل الأسهم السعودية | Saudi Stock Analysis",
  description: "منصة متقدمة لتحليل أسهم السوق السعودي (تداول) مع مؤشرات فنية وإشارات آلية",
  keywords: "أسهم, سوق سعودي, تداول, تحلیل فني, TASI, تاسي",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // جلب الأسهم الأساسية للقائمة الجانبية العالمية
  const initialStocks = await fetchAllStocksData(1); // نحتاج فقط لآخر البيانات

  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <PriceProvider>
          <AlertProvider>
            <div className="app-shell">
              <Header />
              <div className="terminal-layout">
                <GlobalSidebar initialStocks={initialStocks} />
                <main className="main-viewport">
                  {children}
                  <Footer />
                </main>
              </div>
            </div>
          </AlertProvider>
        </PriceProvider>
      </body>
    </html>
  );
}
