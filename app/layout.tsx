import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import './globals.css'
import { ClerkProvider } from '@clerk/nextjs'
import ConvexClientProvider from '@/components/ConvexClientProvider'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

export const metadata: Metadata = {
  title: 'MenuMagic - Transform Menu Photos Into Beautiful Websites',
  description: 'Convert your restaurant menu photos into professional websites in minutes. Increase online orders, save time, and get a stunning web presence with our AI-powered platform.',
  keywords: 'restaurant website, menu generator, food business, online ordering, restaurant marketing, menu converter, restaurant technology',
  authors: [{ name: 'MenuMagic Team' }],
  creator: 'MenuMagic',
  publisher: 'MenuMagic',
  robots: 'index, follow',
  viewport: 'width=device-width, initial-scale=1',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://menumagic.com',
    title: 'MenuMagic - Transform Menu Photos Into Beautiful Websites',
    description: 'Convert your restaurant menu photos into professional websites in minutes. Increase online orders and grow your food business.',
    siteName: 'MenuMagic',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'MenuMagic - Transform Menu Photos Into Beautiful Websites',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'MenuMagic - Transform Menu Photos Into Beautiful Websites',
    description: 'Convert your restaurant menu photos into professional websites in minutes. Increase online orders and grow your food business.',
    images: ['/twitter-image.jpg'],
    creator: '@menumagic',
  },
  alternates: {
    canonical: 'https://menumagic.com',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <ClerkProvider>
          <ConvexClientProvider>{children}</ConvexClientProvider>
        </ClerkProvider>
      </body>
    </html>
  )
}