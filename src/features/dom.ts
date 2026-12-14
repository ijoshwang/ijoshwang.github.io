export function hasOpenDialog(): boolean {
  return Boolean(document.querySelector("dialog[open]"));
}

export function hasOpenOverlay(): boolean {
  return Boolean(document.querySelector('dialog[open],header button[aria-expanded="true"]'));
}

export function isEditableTarget(target: EventTarget | null): boolean {
  return (
    target instanceof Element && Boolean(target.closest("input,select,textarea,[contenteditable]"))
  );
}

export function detectImageError(onError: () => void) {
  return (image: HTMLImageElement | null) => {
    if (image?.complete && !image.naturalWidth) onError();
  };
}
