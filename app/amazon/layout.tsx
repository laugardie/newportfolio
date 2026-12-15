import type { Metadata } from "next";
import { notFound } from "next/navigation";

// Local only for now: /amazon answers 404 in production builds until it's ready.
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
