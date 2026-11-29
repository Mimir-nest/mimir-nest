import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Hero from "@/components/home/Hero";
import { Problem, Loop, BugSquash, SystemDesign, InterviewPlanned, Shelf, Audience, OpenSource } from "@/components/home/Sections";
import FAQ from "@/components/home/FAQ";
import { listChallenges } from "@/lib/arena/challenges";

// canonical lives here, not in the root layout, so pages without their own don't inherit "/"
export const metadata = { alternates: { canonical: "https://mimirnest.vercel.app/" } };

export default function Index() {
  // read at build time from frontend/challenges, so the homepage only lists incidents that exist
  const challenges = listChallenges().filter((c) => c.live);
  const featured = challenges.find((c) => c.slug === "mimir-rate-limiter") ?? challenges[0];
  return (
    <div className="min-h-screen bg-mn-background text-on-background">
      <Navbar />
      <main>
      <Hero incident={featured} count={challenges.length} />
      {/* product first: what you can do, then why it's different */}
      <Loop />
      <BugSquash challenges={challenges} />
      <SystemDesign />
      <Problem />
      <InterviewPlanned />
      <Shelf />
      <Audience />
      <FAQ />
      <OpenSource />
      </main>
      <Footer />
    </div>
  );
}
