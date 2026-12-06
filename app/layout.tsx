import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FLEX Portfolio",
  description: "FLEX 디자인 에이전시 포트폴리오",
  icons: { icon: "/favicon.ico" },
  openGraph: {
    title: "FLEX Portfolio",
    description: "FLEX 디자인 에이전시 포트폴리오",
    images: ["/slides/001.webp"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
