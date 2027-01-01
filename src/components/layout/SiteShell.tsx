import type { ReactNode } from 'react'
import { Header } from './Header'
import { Newsletter } from '@/components/forms/Newsletter'
import { Footer } from './Footer'

// Standard page frame: skip-target <main> between header and footer.
export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <>
      <Header />
      <main id="main">{children}</main>
      <Newsletter />
      <Footer />
    </>
  )
}
