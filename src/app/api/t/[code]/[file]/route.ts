import { NextResponse } from "next/server";
import { SITE_URL } from "@/lib/site";
import { skillTree } from "@/lib/skill-files";
import { encode, isDefault, resolve, studioPath } from "@/lib/studio/config";
import { skillSlug, themeCss, withCopy } from "@/lib/studio/skill";

// A studio look, as files. `code` is a preset (ink, dew, toplight, chamfer) or the eight-
// character code from the studio's --preset chip. SKILL.md carries your picks on top of
// the preset; theme.css carries the values; files.json is the whole folder, which is what
// `npx @kshv/taste add <studio link>` installs.

const HEADERS = { "cache-control": "public, max-age=31536000, immutable", "access-control-allow-origin": "*" };

export async function GET(_req: Request, { params }: { params: Promise<{ code: string; file: string }> }) {
  const { code, file } = await params;
  const c = resolve(code);
  if (!c) return new NextResponse("Not a preset or a studio code.", { status: 404 });
  const slug = skillSlug(c.preset);
  const link = `${SITE_URL}${isDefault(c) ? studioPath(c) : `/studio/${c.preset}?t=${encode(c)}`}`;
  const tree = skillTree(slug);
  const md = withCopy(tree.find((f) => f.path === "SKILL.md")!.content, c, link);
  const css = themeCss(c);

  if (file === "SKILL.md") return new NextResponse(md, { headers: { ...HEADERS, "content-type": "text/markdown; charset=utf-8" } });
  if (file === "theme.css") return new NextResponse(css, { headers: { ...HEADERS, "content-type": "text/css; charset=utf-8" } });
  if (file === "files.json") {
    const files = [...tree.map((f) => (f.path === "SKILL.md" ? { ...f, content: md } : f)), { path: "assets/theme.css", content: css }];
    return NextResponse.json({ name: slug, link, files }, { headers: HEADERS });
  }
  return new NextResponse("Not found.", { status: 404 });
}
