import type { Metadata } from "next";

import { Landing } from "@/components/home/Landing";
import { JsonLd } from "@/components/seo/JsonLd";
import { absoluteUrl } from "@/lib/site";
import { homeStructuredData } from "@/lib/structuredData";
import "@/components/home/home.css";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: { url: "/" },
};

const LATEST_ANDROID_APK =
  "https://github.com/Piyushrathoree/QuickNotes/releases/latest/download/quicknote.apk";

/** Use the latest signed GitHub release unless a deployment provides another HTTPS APK URL. */
function androidDownload(): string | null {
  const configuredUrl = process.env.QUICKNOTES_ANDROID_APK_URL?.trim();
  const url = URL.parse(configuredUrl || LATEST_ANDROID_APK);
  return url?.protocol === "https:" && !url.username && !url.password && url.pathname.toLowerCase().endsWith(".apk")
    ? url.href
    : LATEST_ANDROID_APK;
}

export default function Home() {
  return (
    <>
      <JsonLd data={homeStructuredData()} />
      <Landing apkUrl={androidDownload()} mcpUrl={absoluteUrl("/api/mcp")} />
    </>
  );
}
