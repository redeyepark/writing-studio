import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Link from "next/link";
import { PenLine, BarChart3, Home, Bookmark, Wand2 } from "lucide-react";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "글쓰기 스튜디오",
  description: "AI 기반 한국어 글쓰기 워크플로우 및 문체 분석",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body className={`${inter.variable} font-sans antialiased`}>
        <header className="sticky top-0 z-50 border-b border-gray-200 bg-white/80 backdrop-blur-md">
          <nav className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
            <Link
              href="/"
              className="text-lg font-bold tracking-tight text-gray-900"
            >
              글쓰기 스튜디오
            </Link>
            <ul className="flex items-center gap-6">
              <li>
                <Link
                  href="/"
                  className="flex items-center gap-1.5 text-sm font-medium text-gray-600 transition-colors hover:text-gray-900"
                >
                  <Home className="h-4 w-4" aria-hidden="true" />
                  <span>홈</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/write"
                  className="flex items-center gap-1.5 text-sm font-medium text-gray-600 transition-colors hover:text-gray-900"
                >
                  <PenLine className="h-4 w-4" aria-hidden="true" />
                  <span>글쓰기</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/analyze"
                  className="flex items-center gap-1.5 text-sm font-medium text-gray-600 transition-colors hover:text-gray-900"
                >
                  <BarChart3 className="h-4 w-4" aria-hidden="true" />
                  <span>문체 분석</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/styles"
                  className="flex items-center gap-1.5 text-sm font-medium text-gray-600 transition-colors hover:text-gray-900"
                >
                  <Bookmark className="h-4 w-4" aria-hidden="true" />
                  <span>스타일</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/apply-style"
                  className="flex items-center gap-1.5 text-sm font-medium text-gray-600 transition-colors hover:text-gray-900"
                >
                  <Wand2 className="h-4 w-4" aria-hidden="true" />
                  <span>스타일 적용</span>
                </Link>
              </li>
            </ul>
          </nav>
        </header>
        {children}
      </body>
    </html>
  );
}
