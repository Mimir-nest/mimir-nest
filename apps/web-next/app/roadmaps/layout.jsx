// placeholder page: kept out of search until roadmaps exist
export const metadata = {
  robots: { index: false, follow: true },
  title: "Roadmaps (Planned) | Mimir Nest",
  description: "Structured roadmaps are planned for Mimir Nest. Until then, Learning Paths connect backend primitives to guide chapters and Arena incidents.",
  alternates: {
    canonical: "https://mimirnest.vercel.app/roadmaps",
  },
  openGraph: {
    title: "Roadmaps (Planned) | Mimir Nest",
    description: "Structured roadmaps are planned for Mimir Nest. Until then, Learning Paths connect backend primitives to guide chapters and Arena incidents.",
    url: "https://mimirnest.vercel.app/roadmaps",
  },
  twitter: {
    title: "Roadmaps (Planned) | Mimir Nest",
    description: "Structured roadmaps are planned for Mimir Nest. Until then, Learning Paths connect backend primitives to guide chapters and Arena incidents.",
  },
};

export default function RoadmapsLayout({ children }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "name": "Roadmaps (Planned) | Mimir Nest",
    "description": "Structured roadmaps are planned for Mimir Nest. Until then, Learning Paths connect backend primitives to guide chapters and Arena incidents.",
    "url": "https://mimirnest.vercel.app/roadmaps",
    "breadcrumb": {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Home",
          "item": "https://mimirnest.vercel.app"
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": "Roadmaps",
          "item": "https://mimirnest.vercel.app/roadmaps"
        }
      ]
    }
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {children}
    </>
  );
}
