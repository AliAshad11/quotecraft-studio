import Link from "next/link";
export const metadata = {
  title: "Page not found",
  description: "This QuoteCraft Studio page does not exist.",
  robots: { index: false, follow: false },
};
export default function NotFound() {
  return (
    <div className="shell narrow">
      <div className="panel">
        <h1>Page not found</h1>
        <p>That page does not exist — but your next quote is one click away.</p>
        <p><Link className="btn btn-primary" href="/#create-quote">Create a quote</Link>{" "}
        <Link className="btn btn-ghost" href="/">Home</Link></p>
      </div>
    </div>
  );
}
