/**
 * Document titles per path (pathname → title).
 * Used for document.title in studio pages and for any metadata that needs the section title.
 */
export const SECTION_TITLES: Record<string, string> = {
  "/": "Solo Studio - Physical AI Playground",
  "/chat": "Chat | Solo Studio",
  "/vision": "Vision | Solo Studio",
  "/structured": "Structured JSON | Solo Studio",
  "/embeddings": "Embeddings | Solo Studio",
  "/finetune": "Fine Tune | Solo Studio",
} as const;

export function getPageTitle(pathname: string): string {
  const normalized = pathname === "" ? "/" : pathname.startsWith("/") ? pathname : `/${pathname}`;
  return SECTION_TITLES[normalized] ?? "Solo Studio - Physical AI Playground";
}
