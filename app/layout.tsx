import type { Metadata } from 'next'
import { Inter, Space_Grotesk, JetBrains_Mono } from 'next/font/google'
import Link from 'next/link'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' })
const display = Space_Grotesk({ subsets: ['latin'], variable: '--font-display', weight: ['500', '600', '700'] })
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono', weight: ['400', '500'] })

export const metadata: Metadata = {
  title: 'Weather° — by Waqas Shoaib',
  description: 'Full-stack weather application — AI Engineer Intern Technical Assessment for PM Accelerator',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${display.variable} ${mono.variable} h-full`}>
      <body className="min-h-full antialiased">
        <header className="border-b border-hairline sticky top-0 z-40 bg-paper/85 backdrop-blur-md">
          <div className="max-w-5xl mx-auto px-5 sm:px-6 h-16 flex items-center justify-between">
            <Link href="/" className="font-display font-bold text-xl tracking-tight text-ink">
              Weather<span className="text-accent">°</span>
            </Link>
            <nav className="flex items-center gap-7">
              <Link href="/" className="label hover:text-ink transition-colors relative after:absolute after:left-0 after:-bottom-1 after:h-px after:w-0 after:bg-ink after:transition-all hover:after:w-full">Today</Link>
              <Link href="/history" className="label hover:text-ink transition-colors relative after:absolute after:left-0 after:-bottom-1 after:h-px after:w-0 after:bg-ink after:transition-all hover:after:w-full">History</Link>
            </nav>
          </div>
        </header>
        <main className="max-w-5xl mx-auto px-5 sm:px-6 py-8 sm:py-12">
          {children}
        </main>
      </body>
    </html>
  )
}
