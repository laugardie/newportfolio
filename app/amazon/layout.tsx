import type { Metadata } from "next";
import { notFound } from "next/navigation";

// Live in production: shared by link for the Amazon interview, and kept out of search by robots below.
const HIDDEN = false;

export const metadata: Metadata = {
  title: "Laura García Diéguez — Amazon",
  description: "Portfolio review for the Amazon interview.",
  robots: { index: false, follow: false },
};

export default function AmazonLayout({ children }: { children: React.ReactNode }) {
  if (HIDDEN) notFound();
  return children;
}
