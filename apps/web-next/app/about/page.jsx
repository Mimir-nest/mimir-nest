"use client";

import React from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { ArrowRight, Github } from "lucide-react";
import { motion } from "framer-motion";
import Link from "next/link";



import { PixelScene } from "@/components/pixel";
const About = () => {
  const productAreas = [
    {
      title: "Debug",
      desc: "Bug Squash Arena: fix planted bugs in realistic services, graded by hidden tests, with an autopsy after."
    },
    {
      title: "Design",
      desc: "System design problems on an interactive canvas, the chapter-by-chapter guide and a 500+ question bank."
    },
    {
      title: "Prepare",
      desc: "Placement DSA and non-technical interview prep, kept as a reference library."
    },
    {
      title: "Learn",
      desc: "Learning paths per backend primitive, with curated courses and project ideas."
    }
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
  };

  return (
    <div className="min-h-screen bg-mn-background text-on-background selection:bg-surface-tint/30 flex flex-col justify-between">
      <div>
        <Navbar />
        <main>

        {/* ── 1. HERO ── */}
        <section className="relative pt-[140px] md:pt-[180px] pb-20 md:pb-28 px-6 md:px-16 overflow-hidden pixel-grid border-b border-line">

          <div className="max-w-4xl mx-auto text-center relative z-10 space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-surface-container-high/60 text-xs font-label-caps text-surface-tint tracking-widest uppercase mx-auto font-semibold"
            >
              About Mimir Nest
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="font-display-lg text-display-lg-mobile md:text-display-lg text-foreground leading-tight tracking-tight"
            >
              Learn backend engineering
              <br />
              <span className="text-surface-tint font-medium">by breaking things.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl mx-auto leading-relaxed"
            >
              Mimir Nest is an open-source engineering practice platform where students and engineers design real systems, watch them fail and debug them: the way technical interviews actually test now.
            </motion.p>
          </div>
        <div className="relative z-10 mx-auto mt-10 max-w-5xl sm:mt-14">
          <div className="frame"><PixelScene kind="project" h={90} /></div>
        </div>
      </section>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="max-w-5xl mx-auto px-6 py-20 md:py-28 space-y-24 md:space-y-32"
        >
          {/* ── 2. WHY MIMIR NEST ── */}
          <motion.section variants={itemVariants} className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            <div className="md:col-span-5">
              <h2 className="font-headline-lg text-2xl md:text-3xl text-foreground leading-snug max-w-sm">
                The prep stack trains the wrong skill.
              </h2>
            </div>
            <div className="md:col-span-7 space-y-6 text-on-surface-variant font-body-md text-base leading-relaxed">
              <p>
                Most prep still means memorizing patterns in a blank editor. Interviews now hand you a codebase you didn't write, a failing test and a clock.
              </p>
              <p>
                Mimir Nest is one loop: build a system, break it, debug it. It is free and open source, and the core stays that way.
              </p>
            </div>
          </motion.section>

          {/* ── 3. WHAT IT BRINGS TOGETHER ── */}
          <motion.section variants={itemVariants} className="space-y-12 border-t border-border/40 pt-16">
            <div className="max-w-md">
              <h3 className="font-label-caps text-xs text-surface-tint tracking-widest uppercase font-semibold mb-2">
                One loop
              </h3>
              <p className="font-body-md text-sm text-on-surface-variant leading-relaxed">
                Everything on the site either feeds the build, break, debug loop or stays out of its way.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {productAreas.map((area, index) => (
                <div key={index} className="space-y-3 pl-4 border-l-2 border-surface-tint/20 hover:border-surface-tint transition-colors duration-300">
                  <h4 className="font-headline-sm text-sm font-bold text-foreground uppercase tracking-wider">
                    {area.title}
                  </h4>
                  <p className="font-body-md text-xs text-on-surface-variant leading-relaxed">
                    {area.desc}
                  </p>
                </div>
              ))}
            </div>
          </motion.section>

          {/* ── 4. CODEBASE & REPOSITORY ── */}
          <motion.section
            variants={itemVariants}
            className="rounded-[32px] bg-surface-container p-8 md:p-12 border border-outline-variant/40 grid grid-cols-1 md:grid-cols-12 gap-8 items-center"
          >
            <div className="md:col-span-7 space-y-4">
              <span className="font-label-caps text-xs text-surface-tint tracking-widest uppercase font-semibold block">
                Open Source Repository
              </span>
              <h3 className="font-headline-lg text-2xl md:text-3xl text-foreground font-bold leading-tight">
                Inspect, contribute, and explore.
              </h3>
              <p className="font-body-md text-sm text-on-surface-variant leading-relaxed max-w-xl">
                MimirNest is an open-source project licensed under the MIT License. You can view the code repository, inspect the architecture, contribute improvements, or explore the codebase on GitHub.
              </p>
            </div>
            <div className="md:col-span-5 md:text-right">
              <a
                href="https://github.com/Mimir-nest/mimir-nest"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 rounded-lg font-label-caps text-xs tracking-widest uppercase hover:opacity-95 transition-opacity font-semibold border-none cursor-pointer"
              >
                <Github className="w-4 h-4" />
                <span>View on GitHub</span>
              </a>
            </div>
          </motion.section>

          {/* ── 5. BUILT BY ── */}
          <motion.section variants={itemVariants} className="border-t border-border/40 pt-16 grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            <div className="md:col-span-5">
              <h3 className="font-headline-lg text-xl md:text-2xl text-foreground font-bold">
                Built by Sachin Patel.
              </h3>
            </div>
            <div className="md:col-span-7">
              <p className="font-body-md text-sm text-on-surface-variant leading-relaxed">
                Mimir Nest is created and maintained by{" "}
                <a
                  href="https://www.linkedin.com/in/sachinskyte"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-surface-tint hover:underline font-semibold"
                >
                  Sachin Patel
                </a>{" "}
                and open to contributors: engineers with a production war story can turn it into a challenge.
              </p>
            </div>
          </motion.section>

          {/* ── 6. CLOSING ── */}
          <motion.section variants={itemVariants} className="text-center py-12 space-y-6">
            <p className="font-body-lg text-lg text-foreground font-medium italic tracking-wide">
              Build it. Break it. Debug it.
            </p>
            <div className="pt-2">
              <Link
                href="/#loop"
                className="inline-flex items-center gap-2 text-surface-tint hover:underline font-semibold tracking-wider font-label-caps text-xs uppercase"
              >
                <span>See the loop</span>
                <ArrowRight className="w-4 h-4" aria-hidden />
              </Link>
            </div>
          </motion.section>
        </motion.div>
        </main>
      </div>

      <Footer />
    </div>
  );
};

export default About;
