/**
 * 404 page for any unknown URL or missing project (Figma: "WEB · Error 404 · v2").
 */
import Link from "next/link";
import { ErrorScreen } from "@/components/site/ErrorScreen";

export const metadata = { title: "404 · Erik Widianto" };

export default function NotFound() {
  return (
    <ErrorScreen code={404} eyebrow="Quest not found" message="This page wandered off the map. Jump over it and head back home.">
      <Link href="/#quests" className="qbtn qbtn-ghost py-4 text-[13px]">View quests</Link>
    </ErrorScreen>
  );
}
