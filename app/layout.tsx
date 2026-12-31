import type { Metadata, Viewport } from 'next';
import './globals.css';

const title = 'Sinta — You Are My Favorite Universe ♡';
const description =
  'Sebuah universe kecil yang dibuat khusus untuk Sinta. Happy 20th Birthday, 3 Januari 2027.';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'),
  title,
  description,
  applicationName: 'Sinta Universe',
  authors: [{ name: 'for Sinta' }],
  keywords: ['birthday', 'sinta', 'universe', 'galaxy', '3d', 'interactive'],
  openGraph: {
    title,
    description,
    type: 'website',
    images: ['/art/chibi-wave.webp']
  },
  twitter: { card: 'summary_large_image', title, description },
  icons: {
    icon: [
      {
        url:
          'data:image/svg+xml,' +
          encodeURIComponent(
            `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><defs><radialGradient id="g" cx="50%" cy="35%"><stop offset="0" stop-color="#fff2fb"/><stop offset="0.5" stop-color="#ff9ed0"/><stop offset="1" stop-color="#8f4bd0"/></radialGradient></defs><rect width="32" height="32" rx="8" fill="#0d0620"/><path d="M16 26s-9-5.6-9-11.2A5.1 5.1 0 0 1 16 11a5.1 5.1 0 0 1 9 3.8C25 20.4 16 26 16 26Z" fill="url(#g)"/></svg>`
          )
      }
    ]
  }
};

export const viewport: Viewport = {
  themeColor: '#07030f',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body className="antialiased">{children}</body>
    </html>
  );
}
