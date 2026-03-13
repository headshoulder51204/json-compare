import type { Metadata } from 'next';
import { ThemeProvider } from 'next-themes';
import { Nunito, Amatic_SC } from 'next/font/google';
import './globals.css';

const nunito = Nunito({ subsets: ['latin'], variable: '--font-nunito', weight: ['400','700','900'], display: 'swap' });
const amaticSC = Amatic_SC({ subsets: ['latin'], variable: '--font-amatic', weight: ['700'], display: 'swap' });

export const metadata: Metadata = {
  title: 'JSON Comparator',
  description: 'Compare two JSON objects side-by-side and highlight differences',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${nunito.variable} ${amaticSC.variable} font-sans antialiased`}>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
