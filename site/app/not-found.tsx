import type { Metadata } from "next";
import Link from "next/link";
import { Tuko } from "@/components/Tuko";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <main id="main">
      <div className="wrap lost">
        <Tuko pose="curious" />
        <h1>Naligaw ka ba?</h1>
        <p>Lost? This page doesn&apos;t exist. Tuko looked everywhere.</p>
        <Link className="btn btn-teal" href="/">Back home</Link>
      </div>
    </main>
  );
}
