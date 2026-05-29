import type { Metadata } from "next";
import { Mail, MapPin, MessageCircle } from "lucide-react";
import { ContactForm } from "./ContactForm";
import { config } from "@/lib/config";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Reach the Old Skull Association — for membership, welfare, or partnership questions.",
};

export default function ContactPage() {
  return (
    <section className="container py-20">
      <div className="grid gap-12 lg:grid-cols-2">
        <div>
          <h1 className="font-display text-4xl font-bold text-brand-700 sm:text-5xl">
            Talk to us — we will listen.
          </h1>
          <p className="mt-4 max-w-md text-slate-600">
            For membership questions, welfare requests, or partnership ideas,
            send a note. The executive committee will get back to you within
            three working days.
          </p>

          <div className="mt-10 space-y-5">
            <div className="flex items-start gap-4">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                <Mail size={18} />
              </span>
              <div>
                <p className="text-sm font-medium text-brand-700">Email</p>
                <a
                  href={`mailto:${config.supportEmail}`}
                  className="text-sm text-slate-600 hover:text-brand-700"
                >
                  {config.supportEmail}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-50 text-accent-600">
                <MessageCircle size={18} />
              </span>
              <div>
                <p className="text-sm font-medium text-brand-700">WhatsApp</p>
                <p className="text-sm text-slate-600">
                  Members — use the group. Visitors — please write.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                <MapPin size={18} />
              </span>
              <div>
                <p className="text-sm font-medium text-brand-700">Where we meet</p>
                <p className="text-sm text-slate-600">
                  Busua D/A JSS compound, every December. Online, every day.
                </p>
              </div>
            </div>
          </div>
        </div>

        <ContactForm />
      </div>
    </section>
  );
}
