import type { Metadata } from "next";
import { GuideTabs } from "@/components/admin/GuideTabs";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Procédures administrateur & mise en ligne",
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminGuidePage() {
  return <GuideTabs />;
}
