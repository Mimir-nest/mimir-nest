import Link from "next/link";
import { ArrowRight, Github } from "lucide-react";

// `incident` is a real challenge from frontend/challenges, so the ticket shown here always exists in the Arena.
const Hero = ({ incident, count }) => (
  <section className="relative overflow-hidden border-b-2 border-pop">
    <div aria-hidden className="grid-fine grid-fade absolute inset-0" />
    <div className="relative mx-auto grid max-w-7xl gap-14 px-4 pb-20 pt-28 sm:px-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-center lg:pb-28 lg:pt-36">
      <div>
        <a href="https://mintlify.com" target="_blank" rel="noopener noreferrer" className="mb-4 inline-flex items-center gap-2 font-mono text-xs text-on-surface-variant hover:text-fg">
          <img src="/mintlify.png" alt="" width={18} height={18} className="rounded" />
          Supported by Mintlify
        </a>
        <br />
        <span className="tag bg-sun text-neutral-900 border-transparent shadow-pop">Free &amp; open source · engineering practice</span>
        <h1 className="display mt-7 text-[2.9rem] leading-[0.95] sm:text-7xl xl:text-[5.5rem]">
          Build it.<br />Break it.<br /><span className="text-surface-tint">Debug it.</span>
        </h1>
        <p className="slab-orange mt-8 inline-block bg-surface-tint px-4 py-2.5 text-lg font-bold text-primary-foreground sm:text-xl">
          Learn backend engineering by breaking things.
        </p>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-on-surface-variant">
          Mimir Nest is an open-source practice platform where developers investigate software failures, design systems and
          understand the engineering decisions behind them. The way technical interviews actually test now.
        </p>
        <div className="mt-9 flex flex-col gap-3 sm:flex-row">
          <Link href="/arena" className="slab !rounded-full inline-flex items-center justify-center gap-2 bg-fg px-6 py-3.5 font-semibold text-bg transition-transform hover:-translate-y-0.5">
            Enter Bug Squash Arena <ArrowRight className="h-4 w-4" />
          </Link>
          <Link href="/system-design/problems" className="slab !rounded-full inline-flex items-center justify-center gap-2 bg-panel px-6 py-3.5 font-semibold text-fg transition-transform hover:-translate-y-0.5">
            Open the design canvas
          </Link>
        </div>
        <p className="mt-8 font-mono text-xs text-outline">
          Free · MIT licensed · no sign-up to start ·{" "}
          <a href="https://github.com/Mimir-nest/mimir-nest" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 underline underline-offset-4 hover:text-fg">
            <Github className="h-3.5 w-3.5" aria-hidden />source on GitHub
          </a>
        </p>
      </div>

      <div className="relative">
        <div aria-hidden className="slab absolute -right-2 -top-10 hidden size-24 bg-surface-tint lg:block" />
        <div aria-hidden className="slab absolute -left-7 -top-7 hidden size-14 -rotate-6 bg-sun lg:block" />
        {incident ? (
          <a href={`/arena/incident/${incident.slug}`} className="slab-orange group relative block bg-fg p-6 font-mono text-sm leading-relaxed text-bg transition-transform hover:-translate-y-1 sm:p-8">
            <p className="text-sun">{incident.incidentId} · {incident.severity}</p>
            <p className="mt-2 text-base">{incident.title}</p>
            {incident.report && <p className="mt-3 text-bg/70">{incident.report.replace(/^#+\s*/, "")}</p>}
            <p className="mt-3 text-bg/70">bug class: {incident.bugClass}</p>
            <p className="mt-1 text-sky2">difficulty: {incident.difficulty} · {incident.estimatedMinutes} min</p>
            <p className="mt-6 inline-flex items-center gap-2 border-t border-bg/20 pt-4 text-bg group-hover:text-sun">
              Take the ticket <ArrowRight className="h-4 w-4" />
            </p>
          </a>
        ) : null}
        <p className="annot mt-5 uppercase">
          {count} incident{count === 1 ? "" : "s"} in the Arena today · runs in your browser
        </p>
      </div>
    </div>
  </section>
);

export default Hero;
