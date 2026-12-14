import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Logo, PixelStrip } from "@/components/pixel";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const columns = [
    {
      title: "Product",
      links: [
        { name: "Bug Squash Arena", path: "/arena" },
        { name: "System Design", path: "/system-design/problems" },
        { name: "Placement DSA", path: "/placement-dsa" },
        { name: "Non-Technical Prep", path: "/interview-prep" },
        { name: "Learning Paths", path: "/learn" }
      ]
    },
    {
      title: "Project",
      links: [
        { name: "About", path: "/about" },
        { name: "Blog", path: "/blog" },
        { name: "Contributing", path: "/contributing" },
        { name: "Careers", path: "/careers" },
        { name: "GitHub", path: "https://github.com/Mimir-nest/mimir-nest", isExternal: true },
        { name: "LinkedIn", path: "https://www.linkedin.com/company/mimir-nest/", isExternal: true },
        { name: "Changelog", path: "https://github.com/Mimir-nest/mimir-nest/releases", isExternal: true },
        { name: "License", path: "/license" }
      ]
    },
    {
      title: "Legal",
      links: [
        { name: "Privacy", path: "/privacy" },
        { name: "Security", path: "/security" },
        { name: "Contact", path: "/contact" }
      ]
    }
  ];

  return (
    <footer className="w-full bg-panel2">
      <div className="border-t-2 border-pop"><PixelStrip seed={4} tint="green" /></div>
      <div className="pixel-grid border-t-2 border-pop">

      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 lg:px-16 py-12 sm:py-16 relative z-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          {/* Brand Column */}
          <div className="col-span-1 sm:col-span-2 lg:col-span-1">
            <Link href="/" className="flex items-center gap-2.5 mb-4 hover:opacity-80 transition-opacity">
              <Logo size={30} />
              <span className="kicker !text-fg">Mimir Nest</span>
            </Link>
            <p className="text-muted-foreground leading-relaxed font-body-md text-sm mb-4">
              Free, open-source engineering practice. Design systems, watch them fail, and debug realistic incidents: the way technical interviews actually test now.</p>
            <a
              href="https://mintlify.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 hover:opacity-80 transition-opacity"
            >
              <img src="/mintlify.png" alt="Mintlify logo" width={32} height={32} />
              <span className="text-sm leading-snug">
                <span className="block text-fg font-medium">Supported by Mintlify</span>
                <span className="block text-muted-foreground">Mimir Nest is part of the Mintlify Open Source Program</span>
              </span>
            </a>
          </div>

          {/* Map Columns */}
          {columns.map((col) => (
            <div key={col.title} className="col-span-1">
              <h3 className="kicker mb-3">
                {col.title}
              </h3>
              <ul className="space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.name}>
                    {link.isExternal ? (
                      <a
                        href={link.path}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded text-fg text-sm underline decoration-line underline-offset-4 hover:decoration-accent inline-block"
                      >
                        {link.name}
                      </a>
                    ) : (
                      <Link
                        href={link.path}
                        className="rounded text-fg text-sm underline decoration-line underline-offset-4 hover:decoration-accent inline-block"
                      >
                        {link.name}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Careers */}
        <div className="slab bg-panel p-5 sm:p-6 mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <h3 className="kicker">Careers</h3>
            <p className="text-fg font-body-md text-sm leading-relaxed">
              Interested in working with Mimir Nest? Visit our Careers page to see how to reach out or send your resume.
            </p>
          </div>
          <Link
            href="/careers"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full border-2 border-pop bg-fg px-5 py-2.5 font-mono text-xs font-bold text-bg transition-transform hover:-translate-y-0.5"
          >
            <span>Careers</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden />
          </Link>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 border-t border-line flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-muted-foreground font-body-md text-sm text-center sm:text-left">
            © {currentYear} Mimir Nest. All rights reserved.
          </p>
        </div>
      </div>
      </div>
    </footer>
  );
};

export default Footer;
