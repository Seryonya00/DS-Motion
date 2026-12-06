import './globals.css';
import { Manrope } from 'next/font/google';

const sans = Manrope({ subsets: ['latin', 'cyrillic'], variable: '--sans', display: 'swap' });

export const metadata = {
  title: 'DS Motion: motion design and graphics for games and apps',
  description:
    'Portfolio of Sergey Zubkov: video ads, game trailers, app store creatives and graphics for YouTube and Twitch.',
};

export const viewport = { themeColor: '#0a0607' };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${sans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
