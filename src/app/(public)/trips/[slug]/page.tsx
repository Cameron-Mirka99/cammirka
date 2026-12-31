/** One trip's own mini portfolio, at /trips/<slug>. */

"use client";

import { use } from "react";
import { TripView } from "@/components/trips/TripView";

export default function TripRoute({ params }: { params: Promise<{ slug: string }> }) {
  return <TripView slug={use(params).slug} />;
}
