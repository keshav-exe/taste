// The skills are free and open source. These are the only places the site points at them.
export const REPO = "keshav-exe/taste";
export const REPO_URL = `https://github.com/${REPO}`;
export const PACKAGE = "@kshv/taste";
export const NPM_URL = `https://www.npmjs.com/package/${PACKAGE}`;

export type Method = "skills" | "npm";

/** The install command for one skill, or for all of them when no slug is given. */
export function installCommand(method: Method, slug?: string) {
  if (method === "skills") return slug ? `npx skills add ${REPO} --skill ${slug}` : `npx skills add ${REPO}`;
  return slug ? `npx ${PACKAGE} add ${slug}` : `npx ${PACKAGE} add --all`;
}

/** What the headline install button copies. */
export const INSTALL = installCommand("skills");
