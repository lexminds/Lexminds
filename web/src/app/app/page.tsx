import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  GraduationCap,
  Newspaper,
  BriefcaseBusiness,
  ShieldCheck,
  Smartphone,
  Mail,
  FileText,
  Scale,
  Sparkles,
} from 'lucide-react';

export const metadata: Metadata = {
  title: 'Lex Minds Android App | Legal Learning & Student Resources',
  description:
    'Discover the Lex Minds Android app for legal learning, study resources, quizzes, internships, publications and student development.',
  alternates: {
    canonical: 'https://lexminds-sigma.vercel.app/app',
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    type: 'website',
    title: 'Lex Minds Android App',
    description:
      'Legal learning, study resources, quizzes, internships and publications in one student-focused platform.',
    url: 'https://lexminds-sigma.vercel.app/app',
    siteName: 'Lex Minds',
  },
};

const features = [
  {
    icon: BookOpen,
    title: 'Learning resources',
    description: 'Access structured legal learning material and course-related resources.',
  },
  {
    icon: GraduationCap,
    title: 'Study support',
    description: 'Explore notes and academic resources designed to support law students.',
  },
  {
    icon: Sparkles,
    title: 'Practice and quizzes',
    description: 'Build understanding through practice activities and virtual quizzes.',
  },
  {
    icon: BriefcaseBusiness,
    title: 'Internship opportunities',
    description: 'Discover practical learning opportunities and student programmes.',
  },
  {
    icon: Newspaper,
    title: 'Articles and publications',
    description: 'Read legal updates, student writing and publication content.',
  },
  {
    icon: Smartphone,
    title: 'A student-focused platform',
    description: 'Keep learning resources and platform activities accessible from your Android device.',
  },
];

export default function AppLandingPage() {
  return (
    <main className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[34rem] bg-gradient-to-b from-royal-100/70 via-paper to-transparent dark:from-royal-950/50 dark:via-ink-950 dark:to-transparent" />

      <section className="mx-auto max-w-7xl px-4 pb-16 pt-14 sm:px-6 sm:pb-24 sm:pt-20 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="space-y-7">
            <div className="inline-flex items-center gap-2 border border-royal-300 bg-royal-50 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-royal-700 dark:border-royal-800 dark:bg-royal-950/60 dark:text-royal-300">
              <span className="h-2 w-2 rounded-full bg-royal-500" />
              The Lex Minds Android App
            </div>

            <div className="space-y-5">
              <h1 className="max-w-3xl font-serif text-4xl font-bold leading-[1.08] tracking-tight text-ink-950 dark:text-ink-50 sm:text-6xl">
                Your legal learning journey,
                <span className="block text-royal-600 dark:text-royal-400">in one place.</span>
              </h1>
              <p className="max-w-2xl text-base leading-8 text-ink-600 dark:text-ink-300 sm:text-lg">
                Lex Minds is a student-focused legal learning and development platform.
                Explore study resources, practice activities, internships, articles and
                opportunities designed to help law students learn, research and grow.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <a
                href="mailto:lexmindsindia@gmail.com?subject=Lex%20Minds%20Android%20App%20Release"
                className="btn-brand-primary inline-flex min-h-12 items-center justify-center gap-2 px-6 py-3 text-sm"
              >
                Ask about app availability <ArrowRight className="h-4 w-4" />
              </a>
              <Link
                href="/"
                className="inline-flex min-h-12 items-center justify-center gap-2 border border-ink-900/20 px-6 py-3 text-sm font-semibold text-ink-800 transition-colors hover:border-royal-500 hover:text-royal-600 dark:border-ink-700 dark:text-ink-100 dark:hover:text-royal-300"
              >
                Visit Lex Minds website
              </Link>
            </div>

            <p className="max-w-xl border-l-2 border-royal-500 pl-4 text-sm leading-6 text-ink-500 dark:text-ink-400">
              Official public download information will be published on this page when
              the app release channel is ready. Please use only download links published
              by Lex Minds.
            </p>
          </div>

          <div className="relative mx-auto w-full max-w-md">
            <div className="absolute -inset-5 bg-royal-500/10 blur-3xl" />
            <div className="relative border border-ink-900/15 bg-surface-light p-7 shadow-brutal dark:border-ink-700 dark:bg-surface-dark sm:p-9">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl border border-royal-300 bg-royal-50 text-royal-700 dark:border-royal-800 dark:bg-royal-950/70 dark:text-royal-300">
                <Scale className="h-10 w-10" strokeWidth={1.6} />
              </div>
              <div className="mt-6 text-center">
                <p className="font-mono text-xs font-bold uppercase tracking-[0.22em] text-royal-600 dark:text-royal-400">
                  Learn · Research · Grow
                </p>
                <h2 className="mt-3 font-serif text-3xl font-bold text-ink-950 dark:text-ink-50">
                  Lex Minds
                </h2>
                <p className="mt-2 text-sm text-ink-500 dark:text-ink-400">
                  Legal learning and student development
                </p>
              </div>
              <div className="mt-8 grid grid-cols-2 gap-3">
                <div className="border border-ink-900/10 bg-paper p-4 dark:border-ink-700 dark:bg-ink-900">
                  <BookOpen className="h-5 w-5 text-royal-600 dark:text-royal-400" />
                  <p className="mt-3 text-sm font-semibold text-ink-900 dark:text-ink-100">Study</p>
                  <p className="mt-1 text-xs text-ink-500 dark:text-ink-400">Learn at your pace</p>
                </div>
                <div className="border border-ink-900/10 bg-paper p-4 dark:border-ink-700 dark:bg-ink-900">
                  <Newspaper className="h-5 w-5 text-royal-600 dark:text-royal-400" />
                  <p className="mt-3 text-sm font-semibold text-ink-900 dark:text-ink-100">Discover</p>
                  <p className="mt-1 text-xs text-ink-500 dark:text-ink-400">Explore legal content</p>
                </div>
              </div>
              <div className="mt-5 flex items-center justify-center gap-2 border-t border-ink-900/10 pt-5 text-xs text-ink-500 dark:border-ink-700 dark:text-ink-400">
                <ShieldCheck className="h-4 w-4 text-royal-600 dark:text-royal-400" />
                Official Lex Minds information
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-ink-900/10 bg-surface-light/70 py-16 dark:border-ink-800 dark:bg-surface-dark/60 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-3">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-royal-600 dark:text-royal-400">
              What you can explore
            </p>
            <h2 className="font-serif text-3xl font-bold tracking-tight text-ink-950 dark:text-ink-50 sm:text-4xl">
              Built around the needs of law students.
            </h2>
            <p className="text-sm leading-7 text-ink-600 dark:text-ink-300">
              A single platform bringing together academic support, practical exposure
              and legal knowledge.
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map(({ icon: Icon, title, description }) => (
              <article
                key={title}
                className="neo-card bg-surface-light p-6 dark:bg-surface-dark"
              >
                <div className="flex h-11 w-11 items-center justify-center border border-royal-300 bg-royal-50 text-royal-700 dark:border-royal-800 dark:bg-royal-950/60 dark:text-royal-300">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 font-serif text-xl font-bold text-ink-950 dark:text-ink-50">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-ink-600 dark:text-ink-300">
                  {description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="border border-ink-900/15 bg-paper p-7 dark:border-ink-700 dark:bg-ink-950 sm:p-10">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center border border-royal-300 bg-royal-50 text-royal-700 dark:border-royal-800 dark:bg-royal-950/60 dark:text-royal-300">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="font-serif text-2xl font-bold text-ink-950 dark:text-ink-50">
                Policies, support and contact
              </h2>
              <p className="mt-3 text-sm leading-7 text-ink-600 dark:text-ink-300">
                Review the platform policies or contact the Lex Minds team for app
                availability, account assistance or other support.
              </p>
              <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold">
                <Link className="inline-flex items-center gap-2 text-royal-700 hover:underline dark:text-royal-300" href="/privacy">
                  <ShieldCheck className="h-4 w-4" /> Privacy Policy
                </Link>
                <Link className="inline-flex items-center gap-2 text-royal-700 hover:underline dark:text-royal-300" href="/terms">
                  <FileText className="h-4 w-4" /> Terms &amp; Conditions
                </Link>
                <Link className="inline-flex items-center gap-2 text-royal-700 hover:underline dark:text-royal-300" href="/refund-policy">
                  <FileText className="h-4 w-4" /> Cancellation &amp; Refund Policy
                </Link>
                <a className="inline-flex items-center gap-2 text-royal-700 hover:underline dark:text-royal-300" href="mailto:lexmindsindia@gmail.com">
                  <Mail className="h-4 w-4" /> lexmindsindia@gmail.com
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-20 text-center sm:px-6 lg:px-8">
        <p className="text-xs font-mono uppercase tracking-[0.2em] text-ink-500 dark:text-ink-400">
          Lex Minds · India
        </p>
        <p className="mt-3 font-serif text-2xl font-bold text-ink-950 dark:text-ink-50">
          Learn. Research. Write. Create. Grow.
        </p>
      </section>
    </main>
  );
}
