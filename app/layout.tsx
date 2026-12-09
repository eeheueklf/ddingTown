import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { ThemeProvider } from '@/features/theme-provider'
import { Toaster } from '@/shared/ui/sonner'
import { Analytics } from '@vercel/analytics/react'
import './globals.css'
import { MainLayout } from '@/app/_layouts/main-layout'
import QueryProvider from '@/features/query-provider'
import { AmplitudeProvider } from '@/features/_layouts/ui/amplitude-provider'

import { cdn } from '@/lib/utils/cdn'
const _geist = Geist({ subsets: ["latin"] });
const _geistMono = Geist_Mono({ subsets: ["latin"] });

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
}

export const metadata: Metadata = {
  metadataBase: new URL('https://ddingtown.vercel.app'),
  title: {
    default: '띵타운',
    template: '%s | 띵타운',
  },
  description: '띵타이쿤 비공식 팬사이트. 세이지 강화·수수료·채광 수익·해양 연금·공예 계산기',
  keywords: ['띵타이쿤', '띵타운', '마인크래프트', 'Minecraft', '곡괭이', '채굴꾼', '아이템 마켓', '계산기', '강화 계산기', '해양 계산기', '인챈트 계산기', '세이지'],
  icons: {
    icon: [{ url: cdn('/img/shared/icon.svg'), type: 'image/svg+xml' }],
    apple: cdn('/img/shared/icon.png'),
  },
  openGraph: {
    title: '띵타운',
    description: '띵타이쿤 비공식 팬사이트. 세이지 강화·수수료·채광 수익·해양 연금·공예 계산기',
    url: 'https://ddingtown.vercel.app',
    siteName: '띵타운',
    locale: 'ko_KR',
    type: 'website',
    images: [{ url: cdn('/img/shared/icon.png'), width: 512, height: 512, alt: '띵타운 로고' }],
  },
  twitter: {
    card: 'summary',
    title: '띵타운',
    description: '띵타이쿤 비공식 팬사이트. 세이지 강화·수수료·채광 수익·해양 연금·공예 계산기',
    images: [cdn('/img/shared/icon.png')],
  },
  verification: {
    google: 'osKLdMQ1JZk1wWO321nC9GFGT-kj8-SKK8DgeZLkJEo',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "띵타운",
    "alternateName": ["DdingTown"],
    "url": "https://ddingtown.vercel.app",
  };

  return (
    <html lang="ko" suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="font-sans antialiased bg-background">
        <QueryProvider>
          <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
            <AmplitudeProvider>
              <MainLayout>
                {children}
              </MainLayout>
            </AmplitudeProvider>
            <Toaster />
            <Analytics />
          </ThemeProvider>
        </QueryProvider>
      </body>
    </html>
  )
}
