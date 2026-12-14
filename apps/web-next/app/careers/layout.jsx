export const metadata = {
  title: "Careers at Mimir Nest",
  description: "Interested in working with Mimir Nest? Send a DM or your resume to sachinskyte@gmail.com.",
  alternates: {
    canonical: "https://mimirnest.vercel.app/careers",
  },
  openGraph: {
    title: "Careers at Mimir Nest",
    description: "Interested in working with Mimir Nest? Send a DM or your resume to sachinskyte@gmail.com.",
    url: "https://mimirnest.vercel.app/careers",
  },
  twitter: {
    title: "Careers at Mimir Nest",
    description: "Interested in working with Mimir Nest? Send a DM or your resume to sachinskyte@gmail.com.",
  },
};

export default function CareersLayout({ children }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "name": "Careers at Mimir Nest",
    "description": "Interested in working with Mimir Nest? Send a DM or your resume to sachinskyte@gmail.com.",
    "url": "https://mimirnest.vercel.app/careers",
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
          "name": "Careers",
          "item": "https://mimirnest.vercel.app/careers"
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
