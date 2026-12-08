import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Studio } from "@/components/studio/studio";
import { getStars } from "@/lib/github";
import { skillFiles, skillSource } from "@/lib/skill-files";
import { isPreset, PRESETS, type PresetId } from "@/lib/studio/config";
import { skillSlug } from "@/lib/studio/skill";

// One base preset in the studio. Every preset's SKILL.md ships with the page, so switching
// presets and Get Code work without a round trip; your picks arrive in ?t= on the client.

type Props = { params: Promise<{ slug: string }> };

// Every preset is prerendered, so there is no URL data worth streaming around.
export const instant = false;

export function generateStaticParams() {
  return Object.keys(PRESETS).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  if (!isPreset(slug)) return {};
  const p = PRESETS[slug];
  const title = `${p.label} · Studio`;
  const description = `${p.blurb} Change the colours, type, icons, radius and menus, then install it into your agent.`;
  return { title, description, alternates: { canonical: `/studio/${slug}` }, openGraph: { title, description }, twitter: { title, description } };
}

export default async function StudioPage({ params }: Props) {
  const { slug } = await params;
  if (!isPreset(slug)) notFound();
  const sources = Object.fromEntries(
    (Object.keys(PRESETS) as PresetId[]).map((p) => [
      p,
      {
        md: skillSource(skillSlug(p)),
        others: skillFiles(skillSlug(p))
          .map((f) => f.path)
          .filter((f) => f !== "SKILL.md"),
      },
    ]),
  ) as Record<PresetId, { md: string; others: string[] }>;
  return (
    <div className="lg:h-dvh">
      <Studio key={slug} preset={slug} sources={sources} stars={await getStars()} />
    </div>
  );
}
