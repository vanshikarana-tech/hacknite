import Link from 'next/link';
import { ArrowRight, Shield, Zap, FileCode, Globe, BarChart3, Download, MessageSquare, Github } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';

const features = [
  { icon: Globe, title: 'URL Scanner', description: 'Analyze any live website with full visual rendering and DOM inspection via Playwright.' },
  { icon: FileCode, title: 'Code Analysis', description: 'Paste HTML, JSX, or TSX code and get instant WCAG violation detection without deploying.' },
  { icon: Github, title: 'GitHub Scanner', description: 'Scan entire repositories for accessibility issues across all HTML and JSX/TSX files.' },
  { icon: Zap, title: 'AI-Powered Fixes', description: 'Generate accessible replacement code with one click using GPT-4o vision and text models.' },
  { icon: BarChart3, title: 'Score & Breakdown', description: 'Get an overall accessibility score plus per-principle breakdown across all four WCAG pillars.' },
  { icon: MessageSquare, title: 'Chat Assistant', description: 'Ask the AI assistant anything about WCAG violations and get expert remediation guidance.' },
  { icon: Download, title: 'Export Reports', description: 'Download scan results as PDF, JSON, CSV, or Markdown for sharing with your team.' },
  { icon: Shield, title: 'WCAG 2.1 AA', description: 'Comprehensive coverage of all WCAG 2.1 success criteria with precise criterion references.' },
];

export default function HomePage() {
  return (
    <div className="relative">
      {/* Hero */}
      <section className="relative bg-hero-gradient min-h-[calc(100vh-4rem)] flex items-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-slate-900/20 pointer-events-none" aria-hidden="true" />
        <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
          {[...Array(20)].map((_, i) => (
            <div key={i} className="absolute rounded-full opacity-5 bg-primary-400" style={{
              width: `${Math.random() * 300 + 100}px`, height: `${Math.random() * 300 + 100}px`,
              left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%`,
              transform: 'translate(-50%, -50%)',
            }} />
          ))}
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass text-primary-300 text-sm font-medium mb-8">
            <span className="w-2 h-2 rounded-full bg-success-500 animate-pulse" aria-hidden="true" />
            Powered by GPT-4o Vision & Text Models
          </div>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold text-white mb-6 leading-tight">
            Make Your Web<br />
            <span className="gradient-text">Accessible to All</span>
          </h1>

          <p className="text-xl text-slate-300 max-w-2xl mx-auto mb-10 leading-relaxed">
            AI-powered WCAG 2.1 accessibility auditing for URLs, code snippets, and GitHub repositories.
            Get instant scores, one-click fixes, and detailed reports.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/scan">
              <Button size="lg" className="text-base px-8 shadow-lg shadow-primary-500/25 hover:shadow-primary-500/40 transition-shadow">
                Start Scanning Free
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </Button>
            </Link>
            <Link href="/auth/register">
              <Button variant="outline" size="lg" className="text-base px-8 border-white/30 text-white hover:bg-white/10">
                Create Account
              </Button>
            </Link>
          </div>

          <div className="mt-16 flex items-center justify-center gap-8 flex-wrap">
            {[
              { value: 'WCAG 2.1', label: 'Standard' },
              { value: '4 Modes', label: 'Scan Types' },
              { value: 'GPT-4o', label: 'AI Engine' },
              { value: 'Real-time', label: 'Analysis' },
            ].map(({ value, label }) => (
              <div key={label} className="text-center">
                <div className="text-2xl font-bold text-white">{value}</div>
                <div className="text-sm text-slate-400">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 bg-slate-50 dark:bg-slate-950" aria-labelledby="features-heading">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 id="features-heading" className="text-4xl font-bold text-slate-900 dark:text-white mb-4">
              Everything You Need for{' '}
              <span className="text-primary-600">Accessibility</span>
            </h2>
            <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
              A complete accessibility audit platform with AI-powered analysis, automated fixes, and comprehensive reporting.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map(({ icon: Icon, title, description }) => (
              <Card key={title} hover className="group">
                <CardContent>
                  <div className="w-10 h-10 rounded-lg bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center mb-4 group-hover:bg-primary-200 dark:group-hover:bg-primary-900/50 transition-colors">
                    <Icon className="w-5 h-5 text-primary-600 dark:text-primary-400" aria-hidden="true" />
                  </div>
                  <h3 className="font-semibold text-slate-900 dark:text-slate-100 mb-2">{title}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 bg-hero-gradient" aria-labelledby="cta-heading">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 id="cta-heading" className="text-4xl font-bold text-white mb-4">
            Ready to build more accessible software?
          </h2>
          <p className="text-lg text-slate-300 mb-8">
            Start auditing for free. No credit card required.
          </p>
          <Link href="/scan">
            <Button size="lg" className="text-base px-10 shadow-lg shadow-primary-500/30">
              Scan Your First URL
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
