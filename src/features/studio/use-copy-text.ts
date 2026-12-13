import { useEffect, useState } from "react";

export function useCopyText() {
  const [status, setStatus] = useState<"copied" | "manual" | null>(null);

  useEffect(() => {
    if (status !== "copied") return undefined;
    const timer = window.setTimeout(() => setStatus(null), 2500);
    return () => clearTimeout(timer);
  }, [status]);

  async function copy(node: HTMLElement | null) {
    if (!node) return;
    try {
      await navigator.clipboard.writeText(node.textContent);
      setStatus("copied");
    } catch {
      // On HTTP and when permission is denied, preserve a usable selection.
      window.getSelection()?.selectAllChildren(node);
      setStatus("manual");
    }
  }

  return { copy, status, reset: () => setStatus(null) };
}
