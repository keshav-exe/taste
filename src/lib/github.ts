import { cacheLife } from "next/cache";
import { REPO } from "./install";

/** The repo's star count, refreshed hourly. Null when GitHub doesn't answer: the button then shows no count. */
export async function getStars(): Promise<number | null> {
  "use cache";
  cacheLife("hours");
  const res = await fetch(`https://api.github.com/repos/${REPO}`, { headers: { Accept: "application/vnd.github+json" } }).catch(() => null);
  if (!res?.ok) return null;
  const repo: { stargazers_count: number } = await res.json();
  return repo.stargazers_count;
}
