import type { Metadata } from 'next';
import './globals.css';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { ThemeProvider } from '@/components/providers/ThemeProvider';

export const metadata: Metadata = {
  title: 'AccessAI - AI-Powered Accessibility Checker',
  description: 'Audit websites and code for WCAG accessibility violations using AI. Get instant fixes, detailed reports, and improve your accessibility score.',
  keywords: ['accessibility', 'WCAG', 'a11y', 'AI', 'audit', 'web accessibility'],
  openGraph: {
    title: 'AccessAI - AI-Powered Accessibility Checker',
    description: 'Audit websites and code for WCAG accessibility violations using AI.',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen flex flex-col bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
        <ThemeProvider>
          <Navbar />
          <main className="flex-1">
            {children}
          </main>
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}
