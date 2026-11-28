import { Bricolage_Grotesque } from 'next/font/google'
import './site.css'

const font = Bricolage_Grotesque({ subsets: ['latin'], axes: ['opsz'] })

export const metadata = { icons: '/icon.svg' }

export default function Layout({ children }) {
  return (
    <html lang="en" className={font.className}>
      <body>{children}</body>
    </html>
  )
}
