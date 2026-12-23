import '@fontsource-variable/inter/index.css'
import './globals.css'
export const viewport = { themeColor: '#ffffff' }
export const metadata = {
  title: 'TraceDesk · Support workspace',
  description: 'Investigate sample AI Wallet cases and prepare support replies.',
}
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
