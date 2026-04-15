import type { Metadata } from 'next';
import { Manrope } from 'next/font/google';
import { SWRProvider } from '@/components/providers/SWRProvider';
import './globals.css';

const manrope = Manrope({
  variable: '--font-manrope',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
});

export const metadata: Metadata = {
  title: 'Tasks - todo-sdd-bmad',
  description: 'A calm, spacious task management application',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${manrope.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-canvas-bg text-calm-text">
        <SWRProvider>{children}</SWRProvider>
      </body>
    </html>
  );
}
