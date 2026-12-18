import type { Metadata } from "next";
import { notFound } from "next/navigation";

// Hidden in production: /amazon answers 404 on the live site, but still works locally with `npm run dev`.
const HIDDEN = process.env.NODE_ENV === "production";

export const metadata: Metadata = {
  title: "Laura García Diéguez — Amazon",
  description: "Portfolio review for the Amazon interview.",
  robots: { index: false, follow: false },
};

export default function AmazonLayout({ children }: { children: React.ReactNode }) {
  if (HIDDEN) notFound();
  return children;
}
