import './globals.css';
import { Unbounded, Manrope } from 'next/font/google';

const display = Unbounded({ subsets: ['latin', 'cyrillic'], variable: '--display', display: 'swap' });
const sans = Manrope({ subsets: ['latin', 'cyrillic'], variable: '--sans', display: 'swap' });

export const metadata = {
  title: 'DS Motion: motion design and graphics for games and apps',
  description:
    'Portfolio of Sergey Zubkov: video ads, game trailers, app store creatives and graphics for YouTube and Twitch.',
};

export const viewport = { themeColor: '#08050f' };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
