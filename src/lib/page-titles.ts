/**
 * Document titles per path (pathname → title).
 * Used for document.title in studio pages and for any metadata that needs the section title.
 */
export const SECTION_TITLES: Record<string, string> = {
  "/": "Sim | Sim Studio",
  "/chat": "Chat | Sim Studio",
  "/vision": "Vision | Sim Studio",
  "/structured": "Structured JSON | Sim Studio",
  "/embeddings": "Embeddings | Sim Studio",
  "/finetune": "Fine Tune | Sim Studio",
} as const;

export function getPageTitle(pathname: string): string {
  const normalized = pathname === "" ? "/" : pathname.startsWith("/") ? pathname : `/${pathname}`;
  return SECTION_TITLES[normalized] ?? "Sim Studio";
}
