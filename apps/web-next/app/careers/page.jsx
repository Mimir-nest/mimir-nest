import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { PixelScene } from "@/components/pixel/scenes";
import { Briefcase, Mail, Code2, Bug, Layers, Palette, Github, Linkedin } from "lucide-react";

const AREAS = [
  {
    icon: Code2,
    title: "Engineering & Infrastructure",
    desc: "Full-stack product engineering, browser runtime tooling, and platform reliability.",
  },
  {
    icon: Bug,
    title: "Bug Squash Challenges",
    desc: "Designing realistic backend incidents, hidden test suites, and clear root-cause autopsies.",
  },
  {
    icon: Layers,
    title: "System Design & Content",
    desc: "Building architecture scenarios, technical guides, and practical interview preparation material.",
  },
  {
    icon: Palette,
    title: "Design & Product",
    desc: "Crafting focused, responsive interfaces and developer workflows across the platform.",
  },
];

export default function Careers() {
  return (
    <div className="min-h-screen bg-mn-background text-on-background selection:bg-surface-tint/30 flex flex-col justify-between">
      <div>
        <Navbar />

        {/* Hero Section */}
        <section className="relative pt-[120px] md:pt-[150px] pb-16 md:pb-24 px-6 md:px-16 overflow-hidden pixel-grid border-b border-line">
          <div className="max-w-4xl mx-auto text-center relative z-10 space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-panel text-xs font-label-caps text-surface-tint tracking-widest uppercase mx-auto font-semibold">
              <Briefcase className="w-4 h-4 text-surface-tint" />
              <span>Careers</span>
            </div>

            <h1 className="font-display-lg text-display-lg-mobile md:text-display-lg text-foreground leading-tight">
              Work with{" "}
              <span className="text-surface-tint">Mimir Nest.</span>
            </h1>

            <p className="font-body-lg text-body-lg text-muted-foreground max-w-xl mx-auto leading-relaxed">
              We are building practical, open-source tools for engineers to design systems, break them, and debug real incidents.
            </p>
          </div>

          <div className="relative z-10 mx-auto mt-10 max-w-5xl sm:mt-14">
            <div className="frame">
              <PixelScene kind="company" />
            </div>
          </div>
        </section>

        {/* Document Body */}
        <main className="max-w-4xl mx-auto px-6 py-16">
          <div className="bg-surface-container-lowest rounded-[40px] border border-outline-variant/40 p-6 sm:p-10 md:p-14 shadow-sm space-y-10">
            {/* Primary Application Callout */}
            <div className="space-y-4 text-center">
              <h2 className="text-xl font-bold text-mn-primary font-headline-md flex items-center justify-center gap-2.5">
                <Mail className="w-5 h-5 text-surface-tint" />
                <span>How to apply</span>
              </h2>
              <p className="text-sm text-on-surface-variant font-body-md leading-relaxed max-w-lg mx-auto">
                If you want to work with Mimir Nest, send a direct message or your resume to{" "}
                <a
                  href="mailto:sachinskyte@gmail.com?subject=Working%20with%20Mimir%20Nest"
                  className="font-semibold text-surface-tint hover:underline"
                >
                  sachinskyte@gmail.com
                </a>
                . Tell us briefly what you would like to build and share links to your work or GitHub.
              </p>
              <div className="pt-3 flex flex-col sm:flex-row items-center justify-center gap-3">
                <a
                  href="mailto:sachinskyte@gmail.com?subject=Working%20with%20Mimir%20Nest"
                  className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-pop bg-fg px-6 py-3 font-mono text-xs font-bold text-bg transition-transform hover:-translate-y-0.5"
                >
                  <Mail className="w-4 h-4" aria-hidden />
                  <span>Send Resume / Email</span>
                </a>
                <a
                  href="https://www.linkedin.com/company/mimir-nest/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-pop bg-panel px-6 py-3 font-mono text-xs font-bold text-fg transition-transform hover:-translate-y-0.5"
                >
                  <Linkedin className="w-4 h-4" aria-hidden />
                  <span>DM on LinkedIn</span>
                </a>
              </div>
            </div>

            {/* Focus Areas */}
            <div className="space-y-6 pt-8 border-t border-outline-variant/30">
              <h2 className="text-sm font-label-caps text-on-surface-variant/70 tracking-widest uppercase font-semibold text-center mb-6">
                Where you can contribute
              </h2>
              <div className="grid sm:grid-cols-2 gap-4">
                {AREAS.map((area) => {
                  const Icon = area.icon;
                  return (
                    <div
                      key={area.title}
                      className="p-5 rounded-2xl bg-surface-container border border-outline-variant/30 space-y-2"
                    >
                      <div className="flex items-center gap-2.5">
                        <Icon className="w-4.5 h-4.5 text-surface-tint" />
                        <h3 className="text-sm font-bold text-foreground">{area.title}</h3>
                      </div>
                      <p className="text-xs text-on-surface-variant leading-relaxed font-body-md">
                        {area.desc}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Open Source Note */}
            <div className="pt-8 border-t border-outline-variant/30 text-center space-y-4">
              <p className="text-sm text-on-surface-variant font-body-md leading-relaxed">
                Prefer to start by shipping code? Check out the open-source repository first.
              </p>
              <div className="flex justify-center pt-1">
                <a
                  href="https://github.com/Mimir-nest/mimir-nest"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm text-on-surface-variant hover:text-surface-tint font-body-md transition-colors"
                >
                  <Github className="w-4 h-4" />
                  <span>github.com/Mimir-nest/mimir-nest</span>
                </a>
              </div>
            </div>
          </div>
        </main>
      </div>

      <Footer />
    </div>
  );
}
