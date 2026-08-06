import React from "react";

export default function StructuredData() {
  const jsonLdData = [
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      "name": "One Path",
      "operatingSystem": "All",
      "applicationCategory": "ProductivityApplication",
      "offers": {
        "@type": "Offer",
        "price": "0.00",
        "priceCurrency": "USD",
      },
      "description": "One Path is a single-goal focus engine that enforces daily 3-pillar habit execution, consistency heatmaps, and AI performance coaching.",
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": [
        {
          "@type": "Question",
          "name": "What is One Path?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "One Path is a single-goal focus SaaS application that enforces database-level goal isolation, requiring users to commit to three daily action pillars and track performance via consistency heatmaps and AI coaching.",
          },
        },
        {
          "@type": "Question",
          "name": "How does the single-goal constraint work?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "One Path restricts users to exactly one active goal at a time to prevent task fragmentation. A new goal cannot be created until the active goal is completed or intentionally abandoned with reflection.",
          },
        },
      ],
    },
  ];

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdData) }}
    />
  );
}
