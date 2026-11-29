"use client";

import React from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger, } from "@/components/ui/accordion";
import { HelpCircle, Mail } from "lucide-react";
import { motion } from "framer-motion";
import Link from "next/link";
import { Button } from "@/components/ui/button";

import { PixelScene } from "@/components/pixel";
import { faqs } from "./faqs";
const FAQ = () => {
    return (<div className="min-h-screen bg-mn-background text-on-background selection:bg-surface-tint/30">
      <Navbar />

      {/* ── Deep Green Sanctuary Hero ── */}
      <section className="relative pt-[120px] md:pt-[150px] pb-16 md:pb-24 px-6 md:px-16 overflow-hidden pixel-grid border-b border-line">

        <div className="max-w-4xl mx-auto text-center relative z-10 space-y-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-panel text-xs font-label-caps text-surface-tint tracking-widest uppercase mx-auto">
            <HelpCircle className="w-4 h-4 text-surface-tint"/>
            <span>Knowledge Base & Support</span>
          </motion.div>

          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="font-display-lg text-display-lg-mobile md:text-display-lg text-foreground leading-tight">
            Frequently Asked <br />
            <span className="text-surface-tint">Questions.</span>
          </motion.h1>

          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="font-body-lg text-body-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Answers about Bug Squash Arena, the system design canvas, interview prep and contributing to Mimir Nest.
          </motion.p>
        </div>
        <div className="relative z-10 mx-auto mt-10 max-w-5xl sm:mt-14">
          <div className="frame"><PixelScene kind="project" h={90} /></div>
        </div>
      </section>

      {/* ── FAQ Accordion Section ── */}
      <main className="max-w-4xl mx-auto px-6 py-16">
        <Accordion type="single" collapsible className="w-full space-y-4">
          {faqs.map((faq, index) => (<AccordionItem key={index} value={`item-${index}`} className="bg-surface-container-lowest border border-outline-variant/40 rounded-[24px] px-6 md:px-8 shadow-sm hover:border-surface-tint/60 transition-colors">
              <AccordionTrigger className="text-mn-primary hover:text-surface-tint text-left py-6 text-base md:text-lg font-bold font-headline-md">
                {faq.question}
              </AccordionTrigger>
              <AccordionContent className="text-on-surface-variant pb-6 text-sm font-body-md leading-relaxed">
                {faq.answer}
              </AccordionContent>
            </AccordionItem>))}
        </Accordion>

        {/* ── Support Card ── */}
        <div className="mt-16 bg-surface-container text-foreground rounded-2xl p-6 sm:p-8 md:p-12 text-center relative overflow-hidden border border-border/50 shadow-pop space-y-4">
          <div className="w-12 h-12 rounded-xl bg-surface-container-high flex items-center justify-center mx-auto text-surface-tint mb-2 border border-border/40">
            <Mail className="w-6 h-6"/>
          </div>
          <h2 className="font-headline-lg text-2xl md:text-3xl font-bold text-foreground">
            Still Have Questions?
          </h2>
          <p className="text-muted-foreground font-body-md text-sm max-w-md mx-auto">
            Our student support team is always available to help answer your queries or assist with tool feedback.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
            <a href="mailto:support@mimirnest.tech">
              <Button className="bg-primary text-primary-foreground hover:opacity-90 rounded-lg px-8 py-6 font-label-caps text-xs tracking-widest uppercase border-none font-semibold">
                <span>Contact Support</span>
              </Button>
            </a>
            <Link href="/">
              <Button variant="outline" className="border-border text-foreground hover:bg-surface-container rounded-lg px-8 py-6 font-label-caps text-xs tracking-widest uppercase">
                <span>Back to Home</span>
              </Button>
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>);
};
export default FAQ;
