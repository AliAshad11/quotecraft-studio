import "./globals.css";

export const metadata = {
  title: "QuoteCraft Studio — Freelance Quote & Proposal Builder",
  description:
    "Build, save, copy and print professional freelance quotes with live totals, discounts and tax.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
