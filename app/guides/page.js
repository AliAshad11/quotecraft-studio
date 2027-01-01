import Link from "next/link";
import { GUIDES, guidePath } from "@/lib/guides";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Guides for Freelancers — Quoting & Advance Payments",
  description:
    "Practical guides for freelancers and small agencies: how to write a professional price quote and how much advance payment to ask clients for.",
  path: "/guides",
});

export default function GuidesPage() {
  return (
    <div className="shell narrow">
      <section className="marketing">
        <h1>Guides for freelancers</h1>
        <p>
          Short, practical guides on the business side of freelancing —
          quoting clients clearly and getting paid on time. When you are
          ready, turn what you learn into a client-ready document with the{" "}
          <Link href="/#create-quote">free quote builder</Link>.
        </p>
        <div className="card-grid">
          {GUIDES.map((guide) => (
            <article key={guide.slug} className="info-card">
              <h2>
                <Link href={guidePath(guide)}>{guide.title}</Link>
              </h2>
              <p>{guide.description}</p>
              <p className="guide-meta">{guide.readingTime}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
