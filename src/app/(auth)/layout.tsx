import Link from "next/link";
import { Logo } from "@/components/layout/Logo";
import { config } from "@/lib/config";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-50">
      <div className="grid min-h-screen lg:grid-cols-2">
        {/* Brand panel */}
        <div className="relative hidden bg-brand-700 text-white lg:flex lg:flex-col lg:justify-between lg:p-12">
          <div className="absolute inset-0 opacity-30">
            <div className="absolute -left-20 top-10 h-72 w-72 rounded-full bg-accent-500/30 blur-3xl" />
            <div className="absolute -bottom-32 right-0 h-96 w-96 rounded-full bg-warm-gold/20 blur-3xl" />
          </div>
          <Logo variant="light" size="lg" />
          <div className="relative">
            <h2 className="font-display text-4xl font-bold leading-tight">
              The family that grew up together — still grows together.
            </h2>
            <p className="mt-4 max-w-md text-brand-100/85">
              Track your contributions, support each other in welfare, and stay
              close to your Year Group 2008 family — in one calm, secure place.
            </p>
            <ul className="mt-8 space-y-3 text-sm text-brand-100/85">
              <li>• Pay your monthly contribution in seconds</li>
              <li>• Submit welfare requests with privacy and dignity</li>
              <li>• See exactly where every cedi goes</li>
            </ul>
          </div>
          <p className="relative text-xs text-brand-100/60">
            © {new Date().getFullYear()} {config.appName}
          </p>
        </div>

        {/* Form panel */}
        <div className="flex flex-col">
          <header className="flex items-center justify-between px-6 py-5 lg:px-10 lg:py-6">
            <div className="lg:hidden">
              <Logo size="sm" />
            </div>
            <Link
              href="/"
              className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-brand-700 shadow-sm transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
            >
              <span aria-hidden="true">←</span>
              <span>Back to home</span>
            </Link>
          </header>
          <div className="flex flex-1 items-center justify-center px-6 pb-10 pt-2 lg:pt-6">
            <div className="w-full max-w-md">{children}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
