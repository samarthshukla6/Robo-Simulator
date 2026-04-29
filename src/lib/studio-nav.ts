import { startTransition } from "react";

/**
 * Maps feature section ids to routes. Chat lives at /chat; SO-101 sim is the app root /.
 */
export function pushStudioSection(router: { push: (href: string) => void }, section: string) {
  startTransition(() => {
    if (section === "home" || section === "chat") {
      router.push("/chat");
      return;
    }
    if (section === "sim") {
      router.push("/");
      return;
    }
    router.push(`/${section}`);
  });
}
