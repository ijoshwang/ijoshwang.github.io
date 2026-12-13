import { useEffect, useEffectEvent } from "react";

// A detail can arrive on first load, through Back or Forward, or from a
// pasted fragment. Its opener and return position belong to the dialog.
export function useDetailHash(select: (hash: string) => void) {
  const read = useEffectEvent(() => select(window.location.hash));
  useEffect(() => {
    const follow = () => read();
    follow();
    window.addEventListener("popstate", follow);
    window.addEventListener("hashchange", follow);
    return () => {
      window.removeEventListener("popstate", follow);
      window.removeEventListener("hashchange", follow);
    };
  }, []);
}
