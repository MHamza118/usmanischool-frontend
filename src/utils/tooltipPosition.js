/** Keep a fixed tooltip fully inside the viewport. */
export function clampFixedTooltip(el, anchor, { pad = 12, placement = "above" } = {}) {
  if (!el || !anchor) return { ...anchor, placement };

  const r = el.getBoundingClientRect();
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  let left = anchor.left;
  let top = anchor.top;
  let nextPlacement = placement;

  if (r.left < pad) left += pad - r.left;
  if (r.right > vw - pad) left -= r.right - (vw - pad);

  if (placement === "above" && r.top < pad) {
    nextPlacement = "below";
    top = (anchor.triggerBottom ?? anchor.top + 36) + 8;
  } else if (placement === "below" && r.bottom > vh - pad) {
    nextPlacement = "above";
    top = (anchor.triggerTop ?? anchor.top) - 8;
  } else if (placement === "right") {
    if (r.right > vw - pad) {
      left = Math.max(pad, (anchor.triggerLeft ?? left) - r.width - 12);
    }
    if (r.top < pad) top += pad - r.top;
    if (r.bottom > vh - pad) top -= r.bottom - (vh - pad);
  }

  return { left, top, placement: nextPlacement };
}
