/** Small element builder. Text only ever goes in as text, so names cannot inject markup. */
export function h(tag, props = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k in e && k !== 'list') e[k] = v; else if (v !== undefined) e.setAttribute(k, v);
  e.append(...kids.flat().filter(k => k !== null && k !== undefined && k !== false)); return e;
}
export const btn = (label, onclick, cls = '') => h('button', { type: 'button', className: cls, onclick }, label);
/** Replaces the inside of a box and gives the keyboard focus back to the same control. */
export function refill(box, kids) { const k = document.activeElement?.dataset?.k; box.replaceChildren(...kids.flat().filter(Boolean)); if (k) box.querySelector(`[data-k="${CSS.escape(k)}"]`)?.focus({ preventScroll: true }); }
