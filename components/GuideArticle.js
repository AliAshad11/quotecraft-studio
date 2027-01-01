import Link from "next/link";
import { GUIDES, guidePath } from "@/lib/guides";
import { articleJsonLd, faqJsonLd } from "@/lib/seo";

// Shared shell for guide pages: breadcrumb, Article/Breadcrumb/FAQ
// structured data, visible FAQ, builder/pricing CTA and related guides.
// The FAQ JSON-LD is generated from the same data rendered below, so the
// structured data always matches the visible content.
export default function GuideArticle({ guide, faqs, children }) {
  const related = GUIDES.filter((g) => g.slug !== guide.slug);
  const jsonLd = [
    ...articleJsonLd({
      title: guide.title,
      description: guide.description,
      path: guidePath(guide),
      datePublished: guide.datePublished,
    }),
    ...(faqs?.length ? [faqJsonLd(faqs)] : []),
  ];
  return (
    <div className="shell narrow">
      {jsonLd.map((entry, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(entry) }}
        />
      ))}
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <ol>
          <li>
            <Link href="/">Home</Link>
          </li>
          <li>
            <Link href="/guides">Guides</Link>
          </li>
          <li aria-current="page">{guide.title}</li>
        </ol>
      </nav>
      <article className="marketing prose guide">
        <h1>{guide.title}</h1>
        <p className="guide-meta">
          {guide.readingTime} · Updated 1 January 2027
        </p>
        {children}

        {faqs?.length ? (
          <>
            <h2>Frequently asked questions</h2>
            <div className="faq-list">
              {faqs.map(([q, a]) => (
                <details key={q} className="faq-item">
                  <summary>{q}</summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </>
        ) : null}

        <div className="guide-cta">
          <h2>Create your quote free</h2>
          <p>
            QuoteCraft Studio turns the structure above into a clean PDF in
            minutes — services, tax and advance payment included. The free
            builder needs no sign-up; Pro adds cloud sync for $5 USD/month.
          </p>
          <p>
            <Link className="btn btn-primary" href="/#create-quote">
              Create my quote — free
            </Link>{" "}
            <Link className="btn btn-ghost" href="/pricing">
              See pricing
            </Link>
          </p>
        </div>

        {related.length ? (
          <>
            <h2>Related guides</h2>
            <ul>
              {related.map((g) => (
                <li key={g.slug}>
                  <Link href={guidePath(g)}>{g.title}</Link> — {g.description}
                </li>
              ))}
            </ul>
          </>
        ) : null}
      </article>
    </div>
  );
}
