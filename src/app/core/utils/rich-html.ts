/**
 * Second-layer cleanup for admin-authored HTML (Magento product descriptions, CMS articles)
 * that has to bypass Angular's sanitizer because it relies on <button>, <svg>, <dialog>,
 * data-* and style attributes. The real filter is the backend allowlist; this only makes sure
 * nothing executable survives if that ever fails.
 *
 * The HTML is parsed into an inert <template>, so nothing loads or runs while it is cleaned.
 */

/** Elements that can run script, load documents or change how URLs resolve. */
const BLOCKED_TAGS = [
  'script', 'style', 'iframe', 'frame', 'frameset', 'object', 'embed', 'applet', 'form',
  'base', 'meta', 'link', 'noscript', 'template', 'portal',
  // SVG: <animate>/<set> can rewrite href to javascript:, <foreignObject> embeds HTML
  'animate', 'animatemotion', 'animatetransform', 'set', 'foreignobject',
].join(',');

const URL_ATTRS = new Set(['href', 'xlink:href', 'src', 'action', 'formaction', 'poster', 'background', 'cite']);
const BLOCKED_ATTRS = new Set(['srcdoc']);

/** http(s), mailto, tel, in-page anchors and relative URLs; data: only for raster images. */
const SAFE_URL = /^(?:https?:|mailto:|tel:|#|\/|\.{0,2}\/|[^:]*$)/i;
const SAFE_DATA_IMAGE = /^data:image\/(?:png|jpe?g|gif|webp|avif);/i;

export function sanitizeRichHtml(html: string): string {
  const template = document.createElement('template');
  template.innerHTML = html;
  const root = template.content;

  root.querySelectorAll(BLOCKED_TAGS).forEach(el => el.remove());

  root.querySelectorAll('*').forEach(el => {
    for (const attr of Array.from(el.attributes)) {
      const name = attr.name.toLowerCase();
      if (name.startsWith('on') || BLOCKED_ATTRS.has(name)) {
        el.removeAttribute(attr.name);
        continue;
      }
      if (!URL_ATTRS.has(name)) continue;
      // <use> may only point at a symbol inside the same document, never at an external SVG
      const safe = el.localName === 'use'
        ? attr.value.trim().startsWith('#')
        : isSafeUrl(attr.value, name === 'src' && el.localName === 'img');
      if (!safe) el.removeAttribute(attr.name);
    }
  });

  return template.innerHTML;
}

function isSafeUrl(raw: string, allowDataImage: boolean): boolean {
  // Browsers ignore whitespace and control characters inside the scheme ("java\tscript:")
  const url = raw.replace(/[\u0000- \u007f-\u009f]/g, '');
  if (allowDataImage && SAFE_DATA_IMAGE.test(url)) return true;
  return SAFE_URL.test(url);
}
