import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { listChallenges } from "@/lib/arena/challenges";

const title = "Learning Paths — Backend Primitives | Mimir Nest";
const description =
  "One learning path per backend primitive: read the theory in the System Design Guide, then break it in Bug Squash Arena. Courses, projects and roadmaps in one place.";

export const metadata = {
  title,
  description,
  alternates: { canonical: "https://mimirnest.vercel.app/learn" },
  openGraph: { title, description, url: "https://mimirnest.vercel.app/learn", type: "website", siteName: "Mimir Nest" },
};

// Each primitive pairs existing guide chapters (deep-linked via #topic-<id>) with the Arena incidents that exercise it.
const PATHS = [
  { name: "Rate limiting", topics: [["rate-limiting", "Rate Limiting"]], incidents: ["mimir-rate-limiter"] },
  { name: "Caching", topics: [["caching", "Caching"], ["consistent-hashing", "Consistent Hashing"]], incidents: ["mimir-dashboard-cache", "mimir-feed-api"] },
  { name: "Queues & background jobs", topics: [["message-queues", "Message Queues"], ["publish-subscribe", "Publish-Subscribe"]], incidents: ["mimir-job-queue", "mimir-webhook-worker"] },
  { name: "Transactions & data correctness", topics: [["transactions", "Transactions"], ["acid-base", "ACID and BASE"]], incidents: ["mimir-invoice-totals", "mimir-customer-export"] },
  { name: "Auth & request integrity", topics: [["oauth-oidc", "OAuth 2.0 and OIDC"], ["api-gateway", "API Gateway"]], incidents: ["mimir-webhook-verify"] },
  { name: "Load balancing & scale", topics: [["load-balancing", "Load Balancing"], ["database-replication", "Database Replication"]], incidents: [], design: true },
];

const MORE = [
  { name: "Courses", href: "/courses", text: "Free, curated courses from external providers." },
  { name: "Projects", href: "/projects", text: "Project ideas to build and put on a resume." },
  { name: "Roadmaps", href: "/roadmaps", text: "Structured visual paths.", planned: true },
];

export default function LearnPage() {
  const bySlug = Object.fromEntries(listChallenges().map((c) => [c.slug, c]));
  return (
    <div className="min-h-screen bg-mn-background text-on-background">
      <Navbar />
      <main className="pb-24 pt-28 sm:pt-36">
        <section className="mx-auto max-w-6xl px-4 sm:px-6">
          <span className="tag bg-sun text-neutral-900 border-transparent">Learning paths</span>
          <h1 className="display mt-6 text-[2.6rem] leading-[0.98] sm:text-6xl">Read the theory.<br />Then break it.</h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-on-surface-variant">
            One path per backend primitive. Each pairs chapters from the System Design Guide with the Arena incidents where that
            primitive fails in production.
          </p>
        </section>

        <section className="mx-auto mt-14 grid max-w-6xl gap-6 px-4 sm:px-6 md:grid-cols-2">
          {PATHS.map((p, i) => {
            const incidents = p.incidents.map((s) => bySlug[s]).filter((c) => c?.live); // non-runnable (Go/Python) tickets have no incident page yet
            return (
              <article key={p.name} className="slab flex flex-col bg-panel p-6">
                <p className="annot uppercase">Path {String(i + 1).padStart(2, "0")}</p>
                <h2 className="display mt-1 text-2xl">{p.name}</h2>
                <p className="kicker mt-5 !text-outline">Read</p>
                <ul className="mt-1.5 space-y-1">
                  {p.topics.map(([id, label]) => (
                    <li key={id}>
                      <Link href={`/system-design-guide#topic-${id}`} className="group inline-flex items-center gap-1.5 underline decoration-line underline-offset-4 hover:decoration-accent">
                        {label} <ArrowRight aria-hidden className="h-3.5 w-3.5" />
                      </Link>
                    </li>
                  ))}
                </ul>
                <p className="kicker mt-5 !text-outline">{p.design ? "Design" : "Break"}</p>
                <ul className="mt-1.5 space-y-1">
                  {incidents.map((c) => (
                    <li key={c.slug}>
                      <a href={`/arena/incident/${c.slug}`} className="inline-flex items-baseline gap-2 underline decoration-line underline-offset-4 hover:decoration-accent">
                        <span className="shrink-0 whitespace-nowrap font-mono text-xs font-bold text-surface-tint">{c.incidentId}</span>
                        {c.title.replace(/^"|"$/g, "")}
                      </a>
                    </li>
                  ))}
                  {p.design && (
                    <li>
                      <Link href="/system-design/problems" className="underline decoration-line underline-offset-4 hover:decoration-accent">
                        Design problems on the canvas
                      </Link>
                    </li>
                  )}
                </ul>
              </article>
            );
          })}
        </section>

        <section className="mx-auto mt-20 max-w-6xl px-4 sm:px-6">
          <p className="kicker !text-outline">More material</p>
          <div className="mt-5 grid gap-5 md:grid-cols-3">
            {MORE.map((m) => (
              <Link key={m.href} href={m.href} className="group border-2 border-pop bg-panel p-5 transition-shadow hover:shadow-pop">
                <span className="flex items-center justify-between gap-2 font-bold">
                  <span>
                    {m.name}
                    {m.planned && <span className="ml-2 rounded-full border border-pop px-1.5 py-0.5 align-middle font-mono text-[10px] uppercase">Planned</span>}
                  </span>
                  <ArrowRight aria-hidden className="h-4 w-4" />
                </span>
                <span className="mt-2 block text-sm leading-relaxed text-on-surface-variant">{m.text}</span>
              </Link>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
