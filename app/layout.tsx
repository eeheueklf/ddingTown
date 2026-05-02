import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { ThemeProvider } from '@/features/theme-provider'
import { Toaster } from '@/features/not/ui/sonner'

import './globals.css'
import { MainLayout } from '@/app/_layouts/main-layout'
import QueryProvider from '@/features/query-provider'

const _geist = Geist({ subsets: ["latin"] });
const _geistMono = Geist_Mono({ subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL('https://dding-town.vercel.app'),
  title: {
    default: '띵타운',
    template: '%s | 띵타운',
  },
  description: '띵타이쿤 전용 경제 도구 — 곡괭이 마켓, 제작 계산기, 채굴꾼 대시보드를 한곳에서',
  keywords: ['띵타이쿤', '띵타운', '마인크래프트', 'Minecraft', '곡괭이', '채굴꾼', '아이템 마켓', '제작 계산기'],
  icons: {
    icon: [{ url: '/img/icon.svg', type: 'image/svg+xml' }],
    apple: '/img/icon.png',
  },
  openGraph: {
    title: '띵타운',
    description: '띵타이쿤 전용 경제 도구 — 곡괭이 마켓, 제작 계산기, 채굴꾼 대시보드를 한곳에서',
    url: 'https://dding-town.vercel.app',
    siteName: '띵타운',
    locale: 'ko_KR',
    type: 'website',
    images: [{ url: '/img/icon.png', width: 512, height: 512, alt: '띵타운 로고' }],
  },
  twitter: {
    card: 'summary',
    title: '띵타운',
    description: '띵타이쿤 전용 경제 도구 — 곡괭이 마켓, 제작 계산기, 채굴꾼 대시보드를 한곳에서',
    images: ['/img/icon.png'],
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "띵타운",
    "alternateName": ["DdingTown"], 
    "url": "https://dding-town.vercel.app",
  }; 

  return (
    <html lang="ko" suppressHydrationWarning>
      <body className="font-sans antialiased bg-background">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <QueryProvider>
          <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
            <MainLayout>
              {children}
            </MainLayout>
            <Toaster />
          </ThemeProvider>
        </QueryProvider>
      </body>
    </html>
  )
}
