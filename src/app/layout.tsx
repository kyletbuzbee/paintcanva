import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
// CSS import - TypeScript may not recognize CSS modules

import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Canva × Paint Hybrid Editor',
  description: 'A hybrid editor combining Canva\'s drag-and-drop flexibility with Microsoft Paint\'s pixel-level precision',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-slate-950`}>
        {children}
      </body>
    </html>
  )
}