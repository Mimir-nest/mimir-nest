export const metadata = {
  title: "About Mimir Nest — Open-Source Engineering Practice",
  description: "Learn about Mimir Nest, a free, open-source engineering practice platform: design systems, break them, debug them.",
  alternates: {
    canonical: "https://mimirnest.vercel.app/about",
  },
  openGraph: {
    title: "About Mimir Nest — Open-Source Engineering Practice",
    description: "Learn about Mimir Nest, a free, open-source engineering practice platform: design systems, break them, debug them.",
    url: "https://mimirnest.vercel.app/about",
  },
  twitter: {
    title: "About Mimir Nest — Open-Source Engineering Practice",
    description: "Learn about Mimir Nest, a free, open-source engineering practice platform: design systems, break them, debug them.",
  },
};

export default function AboutLayout({ children }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "name": "Mimir Nest — Build it. Break it. Debug it.",
    "description": "Learn about Mimir Nest, a free, open-source engineering practice platform: design systems, break them, debug them.",
    "url": "https://mimirnest.vercel.app/about",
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
          "name": "About",
          "item": "https://mimirnest.vercel.app/about"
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
