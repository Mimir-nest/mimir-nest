export const metadata = {
  title: "Mimir Interview (Planned) — Mock Interviews on Your Own GitHub Repo | Mimir Nest",
  description:
    "Planned, not live yet: a mock interview grounded in your own GitHub repo that asks why you made each decision. Join the early-access list.",
  alternates: {
    canonical: "https://mimirnest.vercel.app/interview",
  },
  openGraph: {
    title: "Mimir Interview (Planned) — Mock Interviews on Your Own GitHub Repo | Mimir Nest",
    description:
      "Planned, not live yet: a mock interview grounded in your own GitHub repo that asks why you made each decision. Join the early-access list.",
    url: "https://mimirnest.vercel.app/interview",
    type: "website",
    siteName: "Mimir Nest",
    images: [
      {
        url: "/logo/logo.png",
        width: 512,
        height: 512,
        alt: "Mimir Interview",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Mimir Interview (Planned) — Mock Interviews on Your Own GitHub Repo | Mimir Nest",
    description:
      "Planned, not live yet: a mock interview grounded in your own GitHub repo that asks why you made each decision. Join the early-access list.",
    images: ["/logo/logo.png"],
  },
};

export default function InterviewLayout({ children }) {
  return <>{children}</>;
}
