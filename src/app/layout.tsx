import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
// CSS import - TypeScript may not recognize CSS modules
// @ts-expect-error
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
      <body className={inter.className}>
        {children}
      </body>
    </html>
  )
}