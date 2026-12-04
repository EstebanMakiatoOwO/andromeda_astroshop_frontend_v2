import { sanitizeRichHtml } from './rich-html';

describe('sanitizeRichHtml', () => {
  it('keeps the markup the description templates rely on', () => {
    const html = '<details><summary>Specs</summary><button data-goto-tab="2" style="color:red">Ver</button>'
      + '<svg viewBox="0 0 10 10"><path d="M0 0h10"></path></svg><a href="https://example.com">x</a></details>';
    expect(sanitizeRichHtml(html)).toBe(html);
  });

  it('removes script-capable elements', () => {
    const out = sanitizeRichHtml('<p>ok</p><script>alert(1)</script><iframe src="https://x"></iframe><base href="https://evil">');
    expect(out).toBe('<p>ok</p>');
  });

  it('removes event handler attributes', () => {
    expect(sanitizeRichHtml('<img src="/a.webp" onerror="alert(1)">')).toBe('<img src="/a.webp">');
  });

  it('drops javascript: URLs even when obfuscated with whitespace or entities', () => {
    expect(sanitizeRichHtml('<a href="java&#x09;script:alert(1)">x</a>')).toBe('<a>x</a>');
    expect(sanitizeRichHtml('<a href="  JavaScript:alert(1)">x</a>')).toBe('<a>x</a>');
    expect(sanitizeRichHtml('<a href="data:text/html,<script>alert(1)</script>">x</a>')).toBe('<a>x</a>');
  });

  it('drops SVG elements that can rewrite links', () => {
    const out = sanitizeRichHtml('<svg><a><animate attributeName="href" values="javascript:alert(1)"></animate><text>x</text></a></svg>');
    expect(out).not.toContain('animate');
  });

  it('keeps internal <use> references but drops external ones', () => {
    expect(sanitizeRichHtml('<svg><use href="#icon-star"></use></svg>')).toBe('<svg><use href="#icon-star"></use></svg>');
    expect(sanitizeRichHtml('<svg><use href="https://evil.com/x.svg#a"></use></svg>')).toBe('<svg><use></use></svg>');
  });

  it('allows relative, anchor, mailto and raster data image URLs', () => {
    const html = '<a href="#tab-2">a</a><a href="/productos/x">b</a><a href="mailto:hola@x.com">c</a>'
      + '<img src="data:image/png;base64,AAAA">';
    expect(sanitizeRichHtml(html)).toBe(html);
  });
});
