import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

// Placeholder: roadmaps are planned, not built. The page says so and points to what exists today.
export default function Roadmaps() {
  return (
    <div className="flex min-h-screen flex-col bg-mn-background text-on-background">
      <Navbar />
      <main className="pixel-grid flex flex-1 items-center justify-center px-4 pb-24 pt-32 sm:px-6">
        <div className="slab w-full max-w-xl bg-panel p-6 sm:p-10">
          <span className="tag bg-sun text-neutral-900 border-transparent">Roadmaps · Planned</span>
          <h1 className="display mt-6 text-4xl leading-[1] sm:text-5xl">Not built yet.</h1>
          <p className="mt-5 leading-relaxed text-on-surface-variant">
            Structured roadmaps are planned. Until then, Learning Paths connect each backend primitive to the guide chapters that
            explain it and the Arena incidents where it fails.
          </p>
          <Link href="/learn" className="slab !rounded-full mt-8 inline-flex items-center gap-2 bg-fg px-5 py-3 font-semibold text-bg transition-transform hover:-translate-y-0.5">
            Go to Learning Paths <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
