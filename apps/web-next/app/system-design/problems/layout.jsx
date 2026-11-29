export const metadata = {
  title: "System Design Problems & Architecture Challenges | Mimir Nest",
  description:
    "Practice system design by solving real-world architecture problems with constraints around scale, reliability, cost, and performance.",
  // own canonical: without it this page inherited /system-design (the question bank)
  alternates: { canonical: "https://mimirnest.vercel.app/system-design/problems" },
  openGraph: {
    title: "System Design Problems | Mimir Nest",
    description:
      "Practice system design by solving real-world architecture problems with constraints around scale, reliability, cost, and performance.",
    type: "website",
  },
};

export default function SystemDesignProblemsLayout({ children }) {
  return <>{children}</>;
}
