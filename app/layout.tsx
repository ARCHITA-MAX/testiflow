import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'TestiFlow — Prep. Apply. Get Placed.',
  description: 'Mock interviews, aptitude tests, previous year company papers, and real internship & placement opportunities — all in one place.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}