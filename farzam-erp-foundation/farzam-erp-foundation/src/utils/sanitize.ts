/**
 * XSS-safe HTML escaping and lightweight allowlist sanitizer for any dynamic rich text.
 * Prefer React JSX text nodes everywhere; use sanitizeHtml only when rendering external HTML.
 */

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const ALLOWED_TAGS = new Set(['B', 'STRONG', 'I', 'EM', 'CODE', 'BR', 'SPAN', 'BDI', 'MARK']);

export function sanitizeHtml(dirty: string): string {
  if (typeof window === 'undefined' || typeof DOMParser === 'undefined') {
    return escapeHtml(dirty);
  }
  const parser = new DOMParser();
  const doc = parser.parseFromString(dirty, 'text/html');

  const cleanNode = (node: Node): void => {
    const children = Array.from(node.childNodes);
    for (const child of children) {
      if (child.nodeType === Node.ELEMENT_NODE) {
        const el = child as HTMLElement;
        if (!ALLOWED_TAGS.has(el.tagName)) {
          const text = doc.createTextNode(el.textContent ?? '');
          node.replaceChild(text, el);
          continue;
        }
        // Strip all attributes except safe dir/class
        for (const attr of Array.from(el.attributes)) {
          const name = attr.name.toLowerCase();
          if (name === 'dir' && (attr.value === 'ltr' || attr.value === 'rtl' || attr.value === 'auto')) {
            continue;
          }
          el.removeAttribute(attr.name);
        }
        cleanNode(el);
      }
    }
  };

  cleanNode(doc.body);
  return doc.body.innerHTML;
}
