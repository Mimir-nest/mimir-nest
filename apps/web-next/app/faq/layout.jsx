import { faqs } from "./faqs";

export const metadata = {
  title: "Frequently Asked Questions | Mimir Nest",
  description: "Answers about Bug Squash Arena, the system design canvas, placement prep, privacy and contributing to Mimir Nest.",
  alternates: {
    canonical: "https://mimirnest.vercel.app/faq",
  },
  openGraph: {
    title: "Frequently Asked Questions | Mimir Nest",
    description: "Answers about Bug Squash Arena, the system design canvas, placement prep, privacy and contributing to Mimir Nest.",
    url: "https://mimirnest.vercel.app/faq",
  },
  twitter: {
    title: "Frequently Asked Questions | Mimir Nest",
    description: "Answers about Bug Squash Arena, the system design canvas, placement prep, privacy and contributing to Mimir Nest.",
  },
};

export default function FaqLayout({ children }) {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": faqs.map((f) => ({ "@type": "Question", "name": f.question, "acceptedAnswer": { "@type": "Answer", "text": f.answer } }))
    },
    {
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
          "name": "FAQ",
          "item": "https://mimirnest.vercel.app/faq"
        }
      ]
    }
  ];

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
