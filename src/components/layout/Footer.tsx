import Link from "next/link";
import { config } from "@/lib/config";

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-slate-200 bg-brand-700 text-brand-50">
      <div className="container grid gap-10 py-12 md:grid-cols-4">
        <div className="md:col-span-2">
          <p className="font-display text-xl font-semibold text-white">
            {config.appName}
          </p>
          <p className="mt-2 max-w-md text-sm text-brand-100/85">
            {config.associationMotto}. We are the Year Group {config.yearGroup}{" "}
            of {config.schoolName} — building together, caring together,
            celebrating together.
          </p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-200">
            Explore
          </p>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link href="/about" className="hover:text-white">
                About
              </Link>
            </li>
            <li>
              <Link href="/events" className="hover:text-white">
                Events
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-white">
                Contact
              </Link>
            </li>
            <li>
              <Link href="/dashboard" className="hover:text-white">
                Member portal
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-200">
            Reach us
          </p>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <a
                href={`mailto:${config.supportEmail}`}
                className="hover:text-white"
              >
                {config.supportEmail}
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-brand-600/40">
        <div className="container flex flex-col items-center justify-between gap-2 py-4 text-xs text-brand-200/70 sm:flex-row">
          <span>
            © {year} {config.appName}. All rights reserved.
          </span>
          <span>
            Crafted by{" "}
            <a
              href="https://buildwithinnocent.com"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-white hover:underline"
            >
              Innocent Golden
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}
