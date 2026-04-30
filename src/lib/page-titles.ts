/**
 * Document titles per path (pathname → title).
 * Used for document.title in studio pages and for any metadata that needs the section title.
 */
export const SECTION_TITLES: Record<string, string> = {
  "/": "Solo Sim | Solo App",
  "/chat": "Chat | Solo App",
  "/vision": "Vision | Solo App",
  "/structured": "Structured JSON | Solo App",
  "/embeddings": "Embeddings | Solo App",
  "/finetune": "Fine Tune | Solo App",
} as const;

export function getPageTitle(pathname: string): string {
  const normalized = pathname === "" ? "/" : pathname.startsWith("/") ? pathname : `/${pathname}`;
  return SECTION_TITLES[normalized] ?? "Solo App";
}
