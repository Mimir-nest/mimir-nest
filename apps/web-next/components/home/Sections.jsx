import Link from "next/link";
import { ArrowRight, Github } from "lucide-react";

const Arrow = () => <ArrowRight aria-hidden className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5" />;

function Head({ tag, tagClass = "bg-panel", title, lead, className = "" }) {
  return (
    <div className={className}>
      {tag && <span className={`tag ${tagClass}`}>{tag}</span>}
      <h2 className="display mt-5 text-[2.2rem] leading-[1] text-balance sm:text-5xl lg:text-6xl">{title}</h2>
      {lead && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-on-surface-variant">{lead}</p>}
    </div>
  );
}

/* ── The problem: the prep stack trains the wrong skill ── */
export function Problem() {
  return (
    <section className="border-b-2 border-pop">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28">
        <Head tag="Why it&apos;s different" title="The prep stack trains the wrong skill" />
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          <div className="slab bg-panel p-7">
            <p className="kicker !text-outline">2015 – 2023</p>
            <h3 className="mt-2 text-xl font-bold">Writing code from scratch</h3>
            <ul className="mt-4 list-disc space-y-1.5 pl-5 text-on-surface-variant">
              <li>Memorize algorithm patterns</li>
              <li>Blank editor, toy inputs</li>
              <li>The solution is known in advance</li>
            </ul>
          </div>
          <div className="slab bg-sun p-7 text-neutral-900">
            <p className="kicker !text-neutral-900">Now</p>
            <h3 className="mt-2 text-xl font-bold">Validating code that exists</h3>
            <ul className="mt-4 list-disc space-y-1.5 pl-5">
              <li>Read a codebase you didn&apos;t write</li>
              <li>Debug under time pressure</li>
              <li>Audit AI output for hidden risks</li>
              <li>Defend every line, including the AI&apos;s</li>
            </ul>
          </div>
        </div>
        <p className="slab-orange mt-8 bg-fg p-6 text-lg font-semibold text-bg">
          AI made writing code cheap. Interviews now price reading, breaking and fixing it, and prep platforms haven&apos;t caught up.
        </p>
      </div>
    </section>
  );
}

/* ── The loop: build → break → debug, with honest status per stage ── */
const LOOP = [
  { k: "Build", status: "Live", href: "/system-design/problems", text: "Design real systems on a canvas: load balancers, caches, queues, workers." },
  { k: "Break", status: "Planned", text: "A deterministic simulator floods your design with traffic until it fails, visibly.", hot: true },
  { k: "Debug", status: "Live", href: "/arena", text: "Fix realistic planted bugs in unfamiliar services. Hidden tests grade you. An autopsy explains why." },
];

export function Loop() {
  return (
    <section id="loop" className="scroll-mt-16 border-b-2 border-pop bg-surface-tint text-primary-foreground">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28">
        <h2 className="display text-[2.2rem] leading-[1] sm:text-5xl lg:text-6xl">One loop, not twenty features</h2>
        <ol className="mt-12 grid items-stretch gap-6 lg:grid-cols-[1fr_auto_1fr_auto_1fr]">
          {LOOP.map((s, i) => {
            const card = (
              <div className={`slab h-full p-6 ${s.hot ? "bg-sun text-neutral-900" : "bg-panel text-fg"}`}>
                <div className="flex items-center justify-between gap-3">
                  <h3 className="display text-2xl">{s.k}</h3>
                  <span className={`border-2 border-current px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase ${s.status === "Live" ? "bg-fg text-bg" : "bg-transparent"}`}>{s.status}</span>
                </div>
                <p className="mt-3 leading-relaxed">{s.text}</p>
              </div>
            );
            return [
              <li key={s.k} className="list-none">
                {s.href ? <Link href={s.href} className="block h-full transition-transform hover:-translate-y-1">{card}</Link> : card}
              </li>,
              i < LOOP.length - 1 && <li key={`a${i}`} aria-hidden className="hidden list-none self-center lg:block"><ArrowRight className="h-9 w-9" strokeWidth={3} /></li>,
            ];
          })}
        </ol>
        <p className="mt-10 max-w-3xl text-lg font-semibold">
          Today you can build on the canvas and debug in the Arena. Break, the traffic simulator that connects them, is the next piece in progress.
        </p>
      </div>
    </section>
  );
}

/* ── 01 Bug Squash Arena: lists the real challenges ── */
const MODE = { interview: "Interview mode", "ai-pr": "Review the AI's PR" };

export function BugSquash({ challenges }) {
  return (
    <section id="bug-squash" className="scroll-mt-16 border-b-2 border-pop">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 sm:py-28 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <div>
          <Head tag="01 · Live" tagClass="bg-surface-tint text-primary-foreground border-transparent" title="Bug Squash Arena"
            lead="Read the incident ticket. Find and fix the planted bug in a realistic service you've never seen. Hidden tests grade your patch, all inside your browser." />
          <ul className="mt-7 space-y-2.5 text-on-surface-variant">
            <li><b className="text-fg">Incident framing:</b> a ticket, logs and a failing test</li>
            <li><b className="text-fg">Behavioural bugs:</b> races, cache leaks, dropped jobs, money rounding, forged webhooks</li>
            <li><b className="text-fg">Interview mode:</b> a timed round, no AI assistants</li>
            
            <li><b className="text-fg">The autopsy:</b> root cause plus a real public postmortem of the same class</li>
          </ul>
          <p className="mt-5 border-l-4 border-sun pl-3 text-sm text-on-surface-variant">
            <b className="text-fg">Next:</b> &ldquo;Review the AI&apos;s PR&rdquo; tickets, where you spot the flaw in plausible generated code. The first one is written but doesn&apos;t run in the browser yet.
          </p>
          <Link href="/arena" className="group slab !rounded-full mt-9 inline-flex items-center gap-2 bg-fg px-6 py-3.5 font-semibold text-bg">
            Open the ticket wall <Arrow />
          </Link>
        </div>
        <div className="slab bg-panel">
          <div className="flex items-center justify-between border-b-2 border-pop px-5 py-3">
            <span className="font-mono text-xs font-bold uppercase">Open incidents</span>
            <span className="annot">{challenges.length} tickets</span>
          </div>
          <ul>
            {challenges.map((c) => (
              <li key={c.slug} className="border-b border-line last:border-0">
                <a href={`/arena/incident/${c.slug}`} className="group flex items-start gap-4 px-5 py-4 hover:bg-panel2">
                  <span className="mt-0.5 w-16 shrink-0 font-mono text-xs font-bold text-surface-tint">{c.severity}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold leading-snug">{c.title.replace(/^"|"$/g, "")}</span>
                    <span className="annot mt-1 block">
                      {c.incidentId} · {c.bugClass} · {c.difficulty} · {c.estimatedMinutes} min{MODE[c.mode] ? ` · ${MODE[c.mode]}` : ""}
                    </span>
                  </span>
                  <Arrow />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ── 02 System Design: what's live today vs. what's next ── */
export function SystemDesign() {
  return (
    <section id="system-design" className="scroll-mt-16 border-b-2 border-pop bg-panel2">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28">
        <Head tag="02 · Canvas live · simulator planned" tagClass="bg-sun text-neutral-900 border-transparent" title="System Design Simulator"
          lead="Design on an interactive canvas against real constraints. The next step makes the canvas run: traffic, bottlenecks, queues and failures you can see." />
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          <div className="slab bg-panel p-7">
            <span className="rounded-full border border-pop bg-fg px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase text-bg">Today</span>
            <h3 className="mt-4 text-xl font-bold">Canvas + checklist</h3>
            <p className="mt-3 leading-relaxed text-on-surface-variant">
              Drag components, wire them together, pass requirement checks. Real system-design problems with constraints, plus the
              chapter-by-chapter guide and a 500+ question bank.
            </p>
            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold">
              <Link href="/system-design/problems" className="group inline-flex items-center gap-1.5 underline underline-offset-4">Architecture Lab <Arrow /></Link>
              <Link href="/system-design-guide" className="group inline-flex items-center gap-1.5 underline underline-offset-4">Guide <Arrow /></Link>
              <Link href="/system-design" className="group inline-flex items-center gap-1.5 underline underline-offset-4">Question bank <Arrow /></Link>
            </div>
          </div>
          <div className="slab bg-sun p-7 text-neutral-900">
            <span className="rounded-full border border-current px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase">Next · planned</span>
            <h3 className="mt-4 text-xl font-bold">The canvas runs</h3>
            <p className="mt-3 leading-relaxed">
              Each node gets a numeric model: capacity, latency, cost. Press run: traffic flows, the bottleneck glows, queues back up.
              Many designs can pass; the trade-offs become visible.
            </p>
            <p className="mt-6 font-mono text-xs font-bold uppercase">Not built yet</p>
          </div>
        </div>
        <p className="slab-orange mt-8 overflow-x-auto bg-fg px-6 py-4 font-mono text-sm text-bg">
          scenario: 10k emails/s · p99 &lt; 500 ms · cost &lt; $200/mo → <span className="text-sun">survive it</span>
        </p>
      </div>
    </section>
  );
}

/* ── 03 Mimir Interview: planned, labelled as such ── */
export function InterviewPlanned() {
  return (
    <section id="mimir-interview" className="scroll-mt-16 border-b-2 border-pop">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-24">
        <Head tag="03 · Planned" title="Mimir Interview"
          lead="A mock interview grounded in your own GitHub repo: it reads your code and asks why you made each decision, the question every project-based interview opens with." />
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {[
            ["Bring your own model", "Runs on a local LLM or your own free tier. The platform never pays for inference."],
            ["Two modes", "Unassisted, and AI-assisted. Practise both interview formats."],
            ["Optional voice", "Spoken interviews as an experiment, not the core."],
          ].map(([t, d]) => (
            <div key={t} className="slab bg-panel p-6">
              <h3 className="font-bold">{t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-on-surface-variant">{d}</p>
            </div>
          ))}
        </div>
        <Link href="/interview" className="group mt-9 inline-flex items-center gap-2 font-semibold underline underline-offset-4">
          Not live yet. Read the plan and join the early-access list <Arrow />
        </Link>
      </div>
    </section>
  );
}

/* ── Also here: retained, quieter resources ── */
const SHELF = [
  { name: "Placement DSA", href: "/placement-dsa", text: "Company-wise DSA questions. Still asked in OAs: a library, not the headline." },
  { name: "Non-Technical Prep", href: "/interview-prep", text: "Reference Q&A for seven non-technical interview roles." },
  { name: "Learning Paths", href: "/learn", text: "Courses, projects and roadmaps, gathered around the backend primitives the loop exercises." },
];

export function Shelf() {
  return (
    <section className="border-b-2 border-pop bg-panel2">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
        <p className="kicker !text-outline">Also on the shelf</p>
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {SHELF.map((s) => (
            <Link key={s.href} href={s.href} className="group border-2 border-pop bg-panel p-5 transition-shadow hover:shadow-pop">
              <span className="flex items-center justify-between font-bold">{s.name}<Arrow /></span>
              <span className="mt-2 block text-sm leading-relaxed text-on-surface-variant">{s.text}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── Who it's for ── */
export function Audience() {
  return (
    <section className="border-b-2 border-pop">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28">
        <Head title="Who it's for, in order" />
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          <div className="slab bg-surface-tint p-7 text-neutral-900">
            <p className="kicker !text-primary-foreground">Primary</p>
            <h3 className="mt-2 text-xl font-bold">Final-year CS students facing product-company interviews</h3>
            <p className="mt-3 leading-relaxed">They can solve LeetCode mediums, but have never debugged a codebase they didn&apos;t write, and that is the round they are losing.</p>
          </div>
          <div className="slab bg-panel p-7">
            <p className="kicker !text-outline">Secondary</p>
            <h3 className="mt-2 text-xl font-bold">Engineers 0–3 years in</h3>
            <p className="mt-3 leading-relaxed text-on-surface-variant">Switching jobs, now facing system design rounds for the first time.</p>
          </div>
          <div className="slab bg-panel p-7">
            <p className="kicker !text-outline">Contributors</p>
            <h3 className="mt-2 text-xl font-bold">Senior engineers</h3>
            <p className="mt-3 leading-relaxed text-on-surface-variant">Encode a real production bug you hit as a challenge. Recognition, not payment.</p>
          </div>
        </div>
        <p className="mt-8 font-semibold">Not for: absolute beginners learning to code, or anyone wanting a certificate.</p>
      </div>
    </section>
  );
}

/* ── Closing: free, open source, the ask ── */
export function OpenSource() {
  return (
    <section className="border-b-2 border-pop bg-fg text-bg">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-20 sm:px-6 sm:py-28 lg:grid-cols-[1fr_auto] lg:items-center">
        <div>
          <h2 className="display text-[2.4rem] leading-[0.98] sm:text-6xl lg:text-7xl">Build it. Break it.<br />Debug it.</h2>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-bg/80">
            Free and open source. Challenges run and are graded in your browser, so growth doesn&apos;t grow a bill. Try the first
            challenge, break something, and tell us where it felt fake. Engineers with a war story: turn it into a bug.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/arena" className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-bg bg-sun px-6 py-3 font-mono text-sm font-bold text-neutral-900">
              Try the first challenge
            </Link>
            <a href="https://github.com/Mimir-nest/mimir-nest" target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-bg bg-bg px-6 py-3 font-mono text-sm font-bold text-neutral-900">
              <Github className="h-4 w-4" aria-hidden /> github.com/Mimir-nest
            </a>
            <Link href="/contributing" className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-bg px-6 py-3 font-mono text-sm font-bold">
              Contribute a bug
            </Link>
          </div>
        </div>
        <div aria-hidden className="hidden size-32 border-2 border-bg bg-surface-tint shadow-[8px_8px_0_rgb(var(--c-sun))] lg:block" />
      </div>
    </section>
  );
}
