import { Metadata } from 'next';
import { ScanForm } from '@/components/scan/ScanForm';
import { Card, CardContent } from '@/components/ui/Card';
import { Shield, Zap, FileCode } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Accessibility Scanner | AccessAI',
  description: 'Scan URLs, code snippets, or GitHub repositories for WCAG accessibility violations.',
};

export default function ScanPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-3">
            Accessibility Scanner
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-400">
            Analyze any URL, code snippet, or GitHub repository for WCAG 2.1 violations.
          </p>
        </div>

        <Card className="mb-8">
          <CardContent className="pt-6">
            <ScanForm />
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              icon: Shield,
              title: 'WCAG 2.1 Compliant',
              description: 'Full coverage of A, AA, and AAA criteria across all four principles.',
            },
            {
              icon: Zap,
              title: 'AI-Powered Analysis',
              description: 'GPT-4o analyzes both visual and structural accessibility issues.',
            },
            {
              icon: FileCode,
              title: 'Instant Fix Generation',
              description: 'One-click fixes with Monaco diff editor for before/after comparison.',
            },
          ].map(({ icon: Icon, title, description }) => (
            <Card key={title}>
              <CardContent className="pt-5">
                <Icon className="w-6 h-6 text-primary-600 mb-3" aria-hidden="true" />
                <h3 className="font-semibold text-slate-900 dark:text-slate-100 mb-1 text-sm">{title}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
