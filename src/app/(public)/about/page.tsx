import type { Metadata } from "next";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { config } from "@/lib/config";
import type { Member } from "@/lib/types/database";

export const metadata: Metadata = {
  title: "About",
  description:
    "The story, leadership, and bylaws of the Old Skull Association — Year Group 2008, Busua D/A JSS.",
};

const pillars = [
  {
    title: "Welfare",
    body: "We rise to meet life's most tender moments — childbirth, naming, weddings, funerals, illness, accidents. Each contribution is a vow.",
  },
  {
    title: "Belonging",
    body: "Membership is open to every Year Group 2008 alum of Busua D/A JSS. No fee to be remembered. A small fee to be present.",
  },
  {
    title: "Transparency",
    body: "Funds collected, funds spent, balance on hand — visible to every member, in real time. Trust is built one number at a time.",
  },
  {
    title: "Continuity",
    body: "Leadership rotates annually. The Association outlives any single steward, because the family is bigger than any chair.",
  },
];

export default async function AboutPage() {
  const supabase = createSupabaseServerClient();
  const { data } = await supabase
    .from("members")
    .select(
      "id, full_name, role, profile_photo, business_name, business_type, hometown",
    )
    .in("role", ["chairperson", "secretary", "treasurer", "organizer"])
    .order("role", { ascending: true });

  const leaders = (data ?? []) as Pick<
    Member,
    | "id"
    | "full_name"
    | "role"
    | "profile_photo"
    | "business_name"
    | "business_type"
    | "hometown"
  >[];

  return (
    <>
      <section className="bg-brand-700 py-20 text-white">
        <div className="container max-w-3xl">
          <Badge tone="accent" className="bg-accent-500/20 text-accent-100 ring-accent-400/30">
            About the Association
          </Badge>
          <h1 className="mt-4 font-display text-4xl font-bold sm:text-5xl">
            One classroom became one community.
          </h1>
          <p className="mt-5 text-lg text-brand-100/90">
            In 2008 we shared desks at {config.schoolName}. Today we live in
            different cities, run different businesses, and raise different
            families — yet the bond holds. The Old Skull Association is how we
            tend to it.
          </p>
        </div>
      </section>

      <section className="container py-20">
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-3xl font-bold text-brand-700">
              Our story
            </h2>
            <div className="mt-5 space-y-4 text-slate-700">
              <p>
                The Old Skull Association began as a WhatsApp group — late-night
                voice notes, faded class photos, plans for a reunion that almost
                happened a dozen times.
              </p>
              <p>
                On one of those long calls, the question came up: <em>what if we
                were here for each other when it actually mattered?</em> A
                hospital bill. A funeral arrangement. A wedding gift.
              </p>
              <p>
                We chose a small monthly contribution — small enough that no one
                would feel it, big enough that no one would have to face the hard
                days alone. We elected a chair, a secretary, a treasurer, an
                organiser. And we made a promise to meet, in person, every year.
              </p>
              <p>
                This portal is the next chapter — every contribution recorded,
                every welfare request honoured, every cedi accounted for, and
                every member able to see it all.
              </p>
            </div>
          </div>

          <div>
            <h2 className="font-display text-3xl font-bold text-brand-700">
              What we stand on
            </h2>
            <div className="mt-5 space-y-4">
              {pillars.map((p) => (
                <article
                  key={p.title}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card"
                >
                  <h3 className="font-display text-lg font-semibold text-brand-700">
                    {p.title}
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">{p.body}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-20">
        <div className="container">
          <header className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent-600">
              Executive Committee
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold text-brand-700 sm:text-4xl">
              The members who carry the work
            </h2>
            <p className="mt-3 text-slate-600">
              Elected annually by the membership. Every steward serves at the
              pleasure of the family.
            </p>
          </header>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {leaders.length === 0 ? (
              <div className="col-span-full rounded-2xl border border-dashed border-slate-200 px-6 py-12 text-center text-slate-500">
                Leadership will be displayed here once the executive is in place.
              </div>
            ) : (
              leaders.map((l) => (
                <div
                  key={l.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-card"
                >
                  <Avatar
                    src={l.profile_photo}
                    name={l.full_name}
                    size={88}
                    className="mx-auto"
                  />
                  <p className="mt-4 font-display text-lg font-semibold text-brand-700">
                    {l.full_name}
                  </p>
                  <p className="text-sm capitalize text-accent-600">{l.role}</p>
                  {l.business_name && (
                    <p className="mt-2 text-xs text-slate-500">
                      {l.business_name}
                      {l.business_type && ` · ${l.business_type}`}
                    </p>
                  )}
                  {l.hometown && (
                    <p className="text-xs text-slate-400">{l.hometown}</p>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </>
  );
}
